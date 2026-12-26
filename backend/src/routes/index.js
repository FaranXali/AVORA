import { Router } from 'express'
import authRoutes from './authRoutes.js'
import userRoutes from './userRoutes.js'

const router = Router()

router.get('/health', (_req, res) => {
  return res.status(200).json({
    success: true,
    service: 'avora-backend',
    status: 'ok',
    timestamp: new Date().toISOString(),
  })
})

router.use('/auth', authRoutes)
router.use('/users', userRoutes)

export default router
