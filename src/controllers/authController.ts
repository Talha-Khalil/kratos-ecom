import { Request, Response } from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { eq } from 'drizzle-orm'
import { db } from '../db'
import { users } from '../db/schema'
import { AuthRequest } from '../middleware/auth'

const signToken = (id: string, role: string) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET!, { expiresIn: '7d' })

const userPublic = (u: typeof users.$inferSelect) => ({
  id: u.id,
  email: u.email,
  name: u.name,
  role: u.role,
})

export const register = async (req: Request, res: Response) => {
  const { email, password, name } = req.body
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password required' })
    return
  }

  const existing = await db.query.users.findFirst({ where: eq(users.email, email) })
  if (existing) {
    res.status(400).json({ error: 'Email already registered' })
    return
  }

  const passwordHash = await bcrypt.hash(password, 12)
  const [user] = await db.insert(users).values({ email, passwordHash, name }).returning()

  res.status(201).json({ token: signToken(user.id, user.role!), user: userPublic(user) })
}

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password required' })
    return
  }

  const user = await db.query.users.findFirst({ where: eq(users.email, email) })
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    res.status(401).json({ error: 'Invalid credentials' })
    return
  }

  res.json({ token: signToken(user.id, user.role!), user: userPublic(user) })
}

export const me = async (req: AuthRequest, res: Response) => {
  const user = await db.query.users.findFirst({ where: eq(users.id, req.user!.id) })
  if (!user) {
    res.status(404).json({ error: 'User not found' })
    return
  }
  res.json({ ...userPublic(user), createdAt: user.createdAt })
}
