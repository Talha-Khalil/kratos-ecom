import { Request, Response } from 'express'

export const getAllOrders = async (_req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented' })
}

export const updateOrderStatus = async (_req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented' })
}

export const getAllUsers = async (_req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented' })
}

export const getStats = async (_req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented' })
}

export const getAdminCategories = async (_req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented' })
}
