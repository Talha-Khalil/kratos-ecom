import { Router } from 'express'
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController'
import { authenticate } from '../middleware/auth'
import { adminGuard } from '../middleware/adminGuard'

const router = Router()

router.get('/', getProducts)
router.get('/:id', getProduct)
router.post('/', authenticate, adminGuard, createProduct)
router.put('/:id', authenticate, adminGuard, updateProduct)
router.delete('/:id', authenticate, adminGuard, deleteProduct)

export default router
