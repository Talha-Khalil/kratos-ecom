import { Router } from 'express'
import {
  getAllOrders,
  updateOrderStatus,
  getAllUsers,
  getStats,
  getAdminCategories,
} from '../controllers/adminController'
import { authenticate } from '../middleware/auth'
import { adminGuard } from '../middleware/adminGuard'

const router = Router()

router.use(authenticate, adminGuard)

router.get('/orders', getAllOrders)
router.put('/orders/:id/status', updateOrderStatus)
router.get('/users', getAllUsers)
router.get('/stats', getStats)
router.get('/categories', getAdminCategories)

export default router
