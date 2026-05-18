import { Request, Response } from 'express'
import { eq, and } from 'drizzle-orm'
import { db } from '../db'
import { cartItems, products } from '../db/schema'
import { AuthRequest } from '../middleware/auth'

export const getCart = async (req: Request, res: Response) => {
  const { id } = (req as AuthRequest).user!
  const items = await db.query.cartItems.findMany({
    where: eq(cartItems.userId, id),
    with: { product: true },
  })
  res.json(items)
}

export const addToCart = async (req: Request, res: Response) => {
  const { id: userId } = (req as AuthRequest).user!
  const { productId, quantity } = req.body

  if (!productId || !quantity || quantity < 1) {
    res.status(400).json({ error: 'productId and quantity (≥1) required' })
    return
  }

  const product = await db.query.products.findFirst({ where: eq(products.id, productId) })
  if (!product) {
    res.status(404).json({ error: 'Product not found' })
    return
  }

  const existing = await db.query.cartItems.findFirst({
    where: and(eq(cartItems.userId, userId), eq(cartItems.productId, productId)),
  })

  if (existing) {
    const [item] = await db
      .update(cartItems)
      .set({ quantity: existing.quantity + quantity })
      .where(eq(cartItems.id, existing.id))
      .returning()
    res.json(item)
    return
  }

  const [item] = await db.insert(cartItems).values({ userId, productId, quantity }).returning()
  res.status(201).json(item)
}

export const updateCartItem = async (req: Request, res: Response) => {
  const { id: userId } = (req as AuthRequest).user!
  const { quantity } = req.body

  if (!quantity || quantity < 1) {
    res.status(400).json({ error: 'Quantity must be at least 1' })
    return
  }

  const [item] = await db
    .update(cartItems)
    .set({ quantity })
    .where(and(eq(cartItems.id, req.params.id), eq(cartItems.userId, userId)))
    .returning()

  if (!item) {
    res.status(404).json({ error: 'Cart item not found' })
    return
  }
  res.json(item)
}

export const removeCartItem = async (req: Request, res: Response) => {
  const { id: userId } = (req as AuthRequest).user!

  const [item] = await db
    .delete(cartItems)
    .where(and(eq(cartItems.id, req.params.id), eq(cartItems.userId, userId)))
    .returning()

  if (!item) {
    res.status(404).json({ error: 'Cart item not found' })
    return
  }
  res.json({ message: 'Item removed' })
}

export const clearCart = async (req: Request, res: Response) => {
  const { id: userId } = (req as AuthRequest).user!
  await db.delete(cartItems).where(eq(cartItems.userId, userId))
  res.json({ message: 'Cart cleared' })
}
