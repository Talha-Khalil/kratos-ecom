import { Request, Response } from 'express'

export const checkout = async (_req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented' })
}

export const getOrders = async (_req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented' })
}

export const getOrder = async (_req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented' })
}
