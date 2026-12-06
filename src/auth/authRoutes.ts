import { Router } from 'express'
import { register, login, logout } from './authController.js'
import { authenticate } from '../middleware/authenticate.js'
import { authorize } from '../middleware/authorize.js'
const router = Router()

router.post('/register', register)
router.post('/login', login)

router.get('/me', authenticate, (req, res) => {
  res.json({ userId: req.userId })
})

router.get('/admin-check', authenticate, authorize('admin'), (_req, res) => {
  res.json({ message: 'Admin access granted.' })
})
router.post('/logout', authenticate, logout)
export default router