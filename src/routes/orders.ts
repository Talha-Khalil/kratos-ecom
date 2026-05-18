import { Router } from 'express'
import { checkout, getOrders, getOrder } from '../controllers/orderController'
import { authenticate } from '../middleware/auth'

const router = Router()

router.use(authenticate)

router.post('/', checkout)
router.get('/', getOrders)
router.get('/:id', getOrder)

export default router
