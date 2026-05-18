import { Request, Response } from 'express'
import { eq, sql } from 'drizzle-orm'
import { db } from '../db'
import { orders, users, products, categories } from '../db/schema'

const VALID_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'] as const

export const getAllOrders = async (_req: Request, res: Response) => {
  const allOrders = await db.query.orders.findMany({
    with: { user: true, items: { with: { product: true } } },
    orderBy: (o, { desc }) => [desc(o.createdAt)],
  })
  res.json(allOrders)
}

export const updateOrderStatus = async (req: Request, res: Response) => {
  const { status } = req.body

  if (!VALID_STATUSES.includes(status)) {
    res.status(400).json({ error: `Status must be one of: ${VALID_STATUSES.join(', ')}` })
    return
  }

  const [order] = await db
    .update(orders)
    .set({ status, updatedAt: new Date() })
    .where(eq(orders.id, req.params.id))
    .returning()

  if (!order) {
    res.status(404).json({ error: 'Order not found' })
    return
  }
  res.json(order)
}

export const getAllUsers = async (_req: Request, res: Response) => {
  const allUsers = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
      createdAt: users.createdAt,
    })
    .from(users)
  res.json(allUsers)
}

export const getStats = async (_req: Request, res: Response) => {
  const [[{ totalUsers }], [{ totalOrders }], [{ totalProducts }], [{ revenue }]] =
    await Promise.all([
      db.select({ totalUsers: sql<number>`count(*)::int` }).from(users),
      db.select({ totalOrders: sql<number>`count(*)::int` }).from(orders),
      db.select({ totalProducts: sql<number>`count(*)::int` }).from(products),
      db
        .select({ revenue: sql<string>`coalesce(sum(total), 0)::numeric` })
        .from(orders)
        .where(eq(orders.status, 'delivered')),
    ])

  res.json({ totalUsers, totalOrders, totalProducts, revenue: parseFloat(revenue) })
}

export const getAdminCategories = async (_req: Request, res: Response) => {
  const result = await db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      description: categories.description,
      imageUrl: categories.imageUrl,
      createdAt: categories.createdAt,
      productCount: sql<number>`count(${products.id})::int`,
    })
    .from(categories)
    .leftJoin(products, eq(products.categoryId, categories.id))
    .groupBy(categories.id)

  res.json(result)
}
