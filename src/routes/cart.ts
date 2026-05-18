import { Router } from 'express'
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from '../controllers/cartController'
import { authenticate } from '../middleware/auth'

const router = Router()

router.use(authenticate)

router.get('/', getCart)
router.post('/', addToCart)
router.put('/:id', updateCartItem)
// specific route before param route to avoid conflict
router.delete('/', clearCart)
router.delete('/:id', removeCartItem)

export default router
