import { z } from 'zod'

export const CAMPAIGN_PLATFORMS = [
  'INSTAGRAM',
  'FACEBOOK',
  'LINKEDIN',
  'YOUTUBE',
  'GOOGLE_ADS',
  'EMAIL',
  'BLOG',
  'OTHER',
]

export const CAMPAIGN_STATUSES = [
  'DRAFT',
  'SCHEDULED',
  'ACTIVE',
  'PAUSED',
  'COMPLETED',
  'ARCHIVED',
]

const dateStringSchema = z
  .union([z.string().trim().min(1), z.null(), z.undefined()])
  .transform((val) => {
    if (!val) return null
    const parsed = new Date(val)
    return Number.isNaN(parsed.getTime()) ? 'INVALID_DATE' : parsed
  })
  .refine((val) => val !== 'INVALID_DATE', 'Please provide a valid date.')

const budgetSchema = z
  .union([z.number(), z.string().trim()])
  .transform((val) => Number(val))
  .refine((val) => Number.isFinite(val), 'Planned budget must be a valid number.')
  .refine((val) => val >= 0, 'Planned budget cannot be negative.')
  .refine((val) => val <= 999999999.99, 'Planned budget exceeds supported maximum.')
  .transform((val) => val.toFixed(2))

function hasValidDateRange(data) {
  if (data.startDate && data.endDate && data.endDate < data.startDate) {
    return false
  }
  return true
}

export const campaignIdParamSchema = z.object({
  id: z.string().trim().min(1, 'Campaign ID is required.').max(64),
})

export const listCampaignsQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  platform: z.enum(CAMPAIGN_PLATFORMS).optional(),
  status: z.enum(CAMPAIGN_STATUSES).optional(),
  sortBy: z.enum(['startDate', 'endDate', 'budgetPlanned', 'createdAt', 'updatedAt']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
})

export const createCampaignSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Campaign name must be at least 2 characters.')
      .max(120, 'Campaign name must be 120 characters or fewer.'),
    description: z.string().trim().max(1500, 'Description is too long.').optional().nullable(),
    objective: z
      .string()
      .trim()
      .min(2, 'Marketing objective is required.')
      .max(300, 'Objective is too long.'),
    targetAudience: z
      .string()
      .trim()
      .max(300, 'Target audience must be 300 characters or fewer.')
      .optional()
      .nullable(),
    platform: z.enum(CAMPAIGN_PLATFORMS),
    status: z.enum(CAMPAIGN_STATUSES).optional().default('DRAFT'),
    budgetPlanned: budgetSchema,
    startDate: dateStringSchema,
    endDate: dateStringSchema,
  })
  .refine(hasValidDateRange, {
    message: 'End date cannot precede start date.',
    path: ['endDate'],
  })

export const updateCampaignSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Campaign name must be at least 2 characters.')
      .max(120, 'Campaign name must be 120 characters or fewer.')
      .optional(),
    description: z.string().trim().max(1500, 'Description is too long.').optional().nullable(),
    objective: z
      .string()
      .trim()
      .min(2, 'Marketing objective must be at least 2 characters.')
      .max(300, 'Objective is too long.')
      .optional(),
    targetAudience: z
      .string()
      .trim()
      .max(300, 'Target audience must be 300 characters or fewer.')
      .optional()
      .nullable(),
    platform: z.enum(CAMPAIGN_PLATFORMS).optional(),
    budgetPlanned: budgetSchema.optional(),
    startDate: dateStringSchema.optional(),
    endDate: dateStringSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update.',
  })
  .refine(hasValidDateRange, {
    message: 'End date cannot precede start date.',
    path: ['endDate'],
  })

export const updateCampaignStatusSchema = z.object({
  status: z.enum(CAMPAIGN_STATUSES),
})
