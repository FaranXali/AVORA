import { Router } from 'express'
import { getUser, getUsers } from '../controllers/userController.js'
import { requireAuth } from '../middleware/auth.js'
import { requireRole, requireSelfOrRoles } from '../middleware/rbac.js'
import { validate } from '../middleware/validate.js'
import { listUsersQuerySchema, userIdParamSchema } from '../validators/userValidators.js'

const router = Router()

router.use(requireAuth)

// ADMIN and MARKETING_MANAGER may list team members (e.g., for campaign ownership & lead assignment).
// SALES_REP receives 403 Forbidden.
router.get(
  '/',
  requireRole('ADMIN', 'MARKETING_MANAGER'),
  validate(listUsersQuerySchema, 'query'),
  getUsers
)

// ADMIN and MARKETING_MANAGER may inspect any team profile; SALES_REP may only inspect their own.
router.get(
  '/:id',
  validate(userIdParamSchema, 'params'),
  requireSelfOrRoles('id', 'ADMIN', 'MARKETING_MANAGER'),
  getUser
)

export default router
