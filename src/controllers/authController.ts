import { Request, Response } from 'express'
import { AuthRequest } from '../middleware/auth'

export const register = async (_req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented' })
}

export const login = async (_req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented' })
}

export const me = async (req: AuthRequest, res: Response) => {
  res.status(501).json({ error: 'Not implemented' })
}
