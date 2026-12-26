import { Router } from 'express'
import {
  create,
  getOne,
  list,
  remove,
  update,
  updateStatus,
} from '../controllers/campaignController.js'
import { requireAuth } from '../middleware/auth.js'
import { requireRole } from '../middleware/rbac.js'
import { validate } from '../middleware/validate.js'
import {
  campaignIdParamSchema,
  createCampaignSchema,
  listCampaignsQuerySchema,
  updateCampaignSchema,
  updateCampaignStatusSchema,
} from '../validators/campaignValidators.js'

const router = Router()

router.use(requireAuth)

// All authenticated team members can view campaigns for context;
// only ADMIN and MARKETING_MANAGER can create, modify, change status, or delete.
router.get('/', validate(listCampaignsQuerySchema, 'query'), list)
router.get('/:id', validate(campaignIdParamSchema, 'params'), getOne)

router.post(
  '/',
  requireRole('ADMIN', 'MARKETING_MANAGER'),
  validate(createCampaignSchema),
  create
)

router.patch(
  '/:id',
  requireRole('ADMIN', 'MARKETING_MANAGER'),
  validate(campaignIdParamSchema, 'params'),
  validate(updateCampaignSchema),
  update
)

router.patch(
  '/:id/status',
  requireRole('ADMIN', 'MARKETING_MANAGER'),
  validate(campaignIdParamSchema, 'params'),
  validate(updateCampaignStatusSchema),
  updateStatus
)

router.delete(
  '/:id',
  requireRole('ADMIN', 'MARKETING_MANAGER'),
  validate(campaignIdParamSchema, 'params'),
  remove
)

export default router
