import { Router } from 'express'
import { generate } from '../controllers/aiController.js'
import { requireAuth } from '../middleware/auth.js'
import { requireRole } from '../middleware/rbac.js'
import { validate } from '../middleware/validate.js'
import { generateAiSchema } from '../validators/aiValidators.js'

const router = Router()

router.use(requireAuth)

router.post(
  '/generate',
  requireRole('ADMIN', 'MARKETING_MANAGER'),
  validate(generateAiSchema),
  generate
)

export default router
