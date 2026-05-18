import { Request, Response } from 'express'
import { eq, and } from 'drizzle-orm'
import { db } from '../db'
import { orders, orderItems, cartItems, products } from '../db/schema'
import { AuthRequest } from '../middleware/auth'

export const checkout = async (req: Request, res: Response) => {
  const { id: userId } = (req as AuthRequest).user!
  const { shippingAddress } = req.body

  if (!shippingAddress) {
    res.status(400).json({ error: 'Shipping address required' })
    return
  }

  const cart = await db.query.cartItems.findMany({
    where: eq(cartItems.userId, userId),
    with: { product: true },
  })

  if (!cart.length) {
    res.status(400).json({ error: 'Cart is empty' })
    return
  }

  for (const item of cart) {
    if ((item.product.stock ?? 0) < item.quantity) {
      res.status(400).json({ error: `Insufficient stock for "${item.product.name}"` })
      return
    }
  }

  const total = cart
    .reduce((sum, item) => sum + parseFloat(item.product.price) * item.quantity, 0)
    .toFixed(2)

  const order = await db.transaction(async (tx) => {
    const [newOrder] = await tx
      .insert(orders)
      .values({ userId, total, shippingAddress })
      .returning()

    await tx.insert(orderItems).values(
      cart.map(item => ({
        orderId: newOrder.id,
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.product.price,
      }))
    )

    await Promise.all(
      cart.map(item =>
        tx
          .update(products)
          .set({ stock: (item.product.stock ?? 0) - item.quantity, updatedAt: new Date() })
          .where(eq(products.id, item.productId))
      )
    )

    await tx.delete(cartItems).where(eq(cartItems.userId, userId))

    return newOrder
  })

  res.status(201).json(order)
}

export const getOrders = async (req: Request, res: Response) => {
  const { id: userId } = (req as AuthRequest).user!

  const userOrders = await db.query.orders.findMany({
    where: eq(orders.userId, userId),
    with: { items: { with: { product: true } } },
    orderBy: (o, { desc }) => [desc(o.createdAt)],
  })

  res.json(userOrders)
}

export const getOrder = async (req: Request, res: Response) => {
  const { id: userId } = (req as AuthRequest).user!

  const order = await db.query.orders.findFirst({
    where: and(eq(orders.id, req.params.id), eq(orders.userId, userId)),
    with: { items: { with: { product: true } } },
  })

  if (!order) {
    res.status(404).json({ error: 'Order not found' })
    return
  }
  res.json(order)
}
