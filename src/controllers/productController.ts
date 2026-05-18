import { Request, Response } from 'express'
import { eq, gte, lte, ilike, and, asc, desc, sql } from 'drizzle-orm'
import { db } from '../db'
import { products, categories } from '../db/schema'

export const getProducts = async (req: Request, res: Response) => {
  const {
    categoryId,
    categorySlug,
    minPrice,
    maxPrice,
    search,
    sort,
    page = '1',
    limit = '20',
  } = req.query as Record<string, string>

  const pageNum = Math.max(1, parseInt(page) || 1)
  const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 20))
  const offset = (pageNum - 1) * limitNum

  const conditions = []

  if (categorySlug) {
    const cat = await db.query.categories.findFirst({ where: eq(categories.slug, categorySlug) })
    if (!cat) {
      res.json({ data: [], pagination: { page: pageNum, limit: limitNum, total: 0, pages: 0 } })
      return
    }
    conditions.push(eq(products.categoryId, cat.id))
  }
  if (categoryId) conditions.push(eq(products.categoryId, categoryId))
  if (minPrice) conditions.push(gte(products.price, minPrice))
  if (maxPrice) conditions.push(lte(products.price, maxPrice))
  if (search) conditions.push(ilike(products.name, `%${search}%`))

  const orderBy =
    sort === 'price_asc' ? asc(products.price)
    : sort === 'price_desc' ? desc(products.price)
    : desc(products.createdAt)

  const whereClause = conditions.length ? and(...conditions) : undefined

  const [rows, [{ total }]] = await Promise.all([
    db
      .select({ product: products, category: categories })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(whereClause)
      .orderBy(orderBy)
      .limit(limitNum)
      .offset(offset),
    db.select({ total: sql<number>`count(*)::int` }).from(products).where(whereClause),
  ])

  res.json({
    data: rows.map(r => ({ ...r.product, category: r.category })),
    pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
  })
}

export const getProduct = async (req: Request, res: Response) => {
  const [row] = await db
    .select({ product: products, category: categories })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(products.id, req.params.id))

  if (!row) {
    res.status(404).json({ error: 'Product not found' })
    return
  }
  res.json({ ...row.product, category: row.category })
}

export const createProduct = async (req: Request, res: Response) => {
  const { name, description, price, stock, categoryId, imageUrl } = req.body
  if (!name || !price) {
    res.status(400).json({ error: 'Name and price required' })
    return
  }

  const [product] = await db
    .insert(products)
    .values({ name, description, price, stock, categoryId, imageUrl })
    .returning()

  res.status(201).json(product)
}

export const updateProduct = async (req: Request, res: Response) => {
  const { name, description, price, stock, categoryId, imageUrl } = req.body

  const [product] = await db
    .update(products)
    .set({ name, description, price, stock, categoryId, imageUrl, updatedAt: new Date() })
    .where(eq(products.id, req.params.id))
    .returning()

  if (!product) {
    res.status(404).json({ error: 'Product not found' })
    return
  }
  res.json(product)
}

export const deleteProduct = async (req: Request, res: Response) => {
  const [product] = await db.delete(products).where(eq(products.id, req.params.id)).returning()
  if (!product) {
    res.status(404).json({ error: 'Product not found' })
    return
  }
  res.json({ message: 'Product deleted' })
}
