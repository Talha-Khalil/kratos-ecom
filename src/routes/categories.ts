import { Router } from 'express'
import {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController'
import { authenticate } from '../middleware/auth'
import { adminGuard } from '../middleware/adminGuard'

const router = Router()

router.get('/', getCategories)
router.get('/:slug', getCategory)
router.post('/', authenticate, adminGuard, createCategory)
router.put('/:id', authenticate, adminGuard, updateCategory)
router.delete('/:id', authenticate, adminGuard, deleteCategory)

export default router
