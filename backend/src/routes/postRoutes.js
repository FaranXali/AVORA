import { Router } from 'express'
import {
  approve,
  create,
  getOne,
  list,
  reject,
  remove,
  submitReview,
  update,
} from '../controllers/postController.js'
import { requireAuth } from '../middleware/auth.js'
import { requireRole } from '../middleware/rbac.js'
import { validate } from '../middleware/validate.js'
import {
  approvePostSchema,
  createPostSchema,
  listPostsQuerySchema,
  postIdParamSchema,
  rejectPostSchema,
  updatePostSchema,
} from '../validators/postValidators.js'

const router = Router()

router.use(requireAuth)

// All authenticated users may view content posts for alignment;
// authoring and scheduling require ADMIN or MARKETING_MANAGER.
// Formal approval / rejection decisions are enforced for ADMIN reviewers only.
router.get('/', validate(listPostsQuerySchema, 'query'), list)
router.get('/:id', validate(postIdParamSchema, 'params'), getOne)

router.post(
  '/',
  requireRole('ADMIN', 'MARKETING_MANAGER'),
  validate(createPostSchema),
  create
)

router.patch(
  '/:id',
  requireRole('ADMIN', 'MARKETING_MANAGER'),
  validate(postIdParamSchema, 'params'),
  validate(updatePostSchema),
  update
)

router.delete(
  '/:id',
  requireRole('ADMIN', 'MARKETING_MANAGER'),
  validate(postIdParamSchema, 'params'),
  remove
)

router.post(
  '/:id/submit-review',
  requireRole('ADMIN', 'MARKETING_MANAGER'),
  validate(postIdParamSchema, 'params'),
  submitReview
)

router.post(
  '/:id/approve',
  requireRole('ADMIN'),
  validate(postIdParamSchema, 'params'),
  validate(approvePostSchema),
  approve
)

router.post(
  '/:id/reject',
  requireRole('ADMIN'),
  validate(postIdParamSchema, 'params'),
  validate(rejectPostSchema),
  reject
)

export default router
