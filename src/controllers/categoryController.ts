import { Request, Response } from 'express'
import { eq, sql } from 'drizzle-orm'
import { db } from '../db'
import { categories, products } from '../db/schema'

export const getCategories = async (_req: Request, res: Response) => {
  const result = await db.select().from(categories)
  res.json(result)
}

export const getCategory = async (req: Request, res: Response) => {
  const cat = await db.query.categories.findFirst({
    where: eq(categories.slug, req.params.slug),
  })
  if (!cat) {
    res.status(404).json({ error: 'Category not found' })
    return
  }

  const [{ productCount }] = await db
    .select({ productCount: sql<number>`count(*)::int` })
    .from(products)
    .where(eq(products.categoryId, cat.id))

  res.json({ ...cat, productCount })
}

export const createCategory = async (req: Request, res: Response) => {
  const { name, slug, description, imageUrl } = req.body
  if (!name || !slug) {
    res.status(400).json({ error: 'Name and slug required' })
    return
  }

  try {
    const [cat] = await db.insert(categories).values({ name, slug, description, imageUrl }).returning()
    res.status(201).json(cat)
  } catch (err: any) {
    if (err.code === '23505') {
      res.status(400).json({ error: 'Name or slug already exists' })
      return
    }
    throw err
  }
}

export const updateCategory = async (req: Request, res: Response) => {
  const { name, slug, description, imageUrl } = req.body

  try {
    const [cat] = await db
      .update(categories)
      .set({ name, slug, description, imageUrl })
      .where(eq(categories.id, req.params.id))
      .returning()

    if (!cat) {
      res.status(404).json({ error: 'Category not found' })
      return
    }
    res.json(cat)
  } catch (err: any) {
    if (err.code === '23505') {
      res.status(400).json({ error: 'Name or slug already exists' })
      return
    }
    throw err
  }
}

export const deleteCategory = async (req: Request, res: Response) => {
  const [{ productCount }] = await db
    .select({ productCount: sql<number>`count(*)::int` })
    .from(products)
    .where(eq(products.categoryId, req.params.id))

  if (productCount > 0) {
    res.status(400).json({ error: 'Cannot delete category with existing products' })
    return
  }

  const [cat] = await db.delete(categories).where(eq(categories.id, req.params.id)).returning()
  if (!cat) {
    res.status(404).json({ error: 'Category not found' })
    return
  }
  res.json({ message: 'Category deleted' })
}
