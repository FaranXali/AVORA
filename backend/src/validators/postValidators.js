import { z } from 'zod'
import { CAMPAIGN_PLATFORMS } from './campaignValidators.js'

export const POST_STATUSES = [
  'DRAFT',
  'PENDING_APPROVAL',
  'CHANGES_REQUESTED',
  'APPROVED',
  'SCHEDULED',
  'PUBLISHED',
]

export const CONTENT_TYPES = ['Image', 'Video', 'Reel', 'Story', 'Text']

const optionalDateSchema = z
  .union([z.string().trim().min(1), z.null(), z.undefined()])
  .transform((val) => {
    if (!val) return null
    const parsed = new Date(val)
    return Number.isNaN(parsed.getTime()) ? 'INVALID_DATE' : parsed
  })
  .refine((val) => val !== 'INVALID_DATE', 'Please provide a valid date and time.')

export const postIdParamSchema = z.object({
  id: z.string().trim().min(1, 'Post ID is required.').max(64),
})

export const listPostsQuerySchema = z.object({
  campaignId: z.string().trim().max(64).optional(),
  channel: z.enum(CAMPAIGN_PLATFORMS).optional(),
  status: z.enum(POST_STATUSES).optional(),
  from: optionalDateSchema.optional(),
  to: optionalDateSchema.optional(),
  search: z.string().trim().max(120).optional(),
})

export const createPostSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Post title must be at least 2 characters.')
    .max(140, 'Post title must be 140 characters or fewer.'),
  caption: z.string().trim().max(3000, 'Caption is too long.').optional().nullable(),
  channel: z.enum(CAMPAIGN_PLATFORMS),
  format: z.enum(CONTENT_TYPES).optional().default('Image'),
  assetUrl: z
    .string()
    .trim()
    .url('Asset URL must be a valid URL.')
    .optional()
    .nullable()
    .or(z.literal('').transform(() => null)),
  scheduledFor: optionalDateSchema.optional(),
  campaignId: z.string().trim().min(1, 'Please select an associated campaign.').max(64),
})

export const updatePostSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, 'Post title must be at least 2 characters.')
      .max(140, 'Post title must be 140 characters or fewer.')
      .optional(),
    caption: z.string().trim().max(3000, 'Caption is too long.').optional().nullable(),
    channel: z.enum(CAMPAIGN_PLATFORMS).optional(),
    format: z.enum(CONTENT_TYPES).optional(),
    assetUrl: z
      .string()
      .trim()
      .url('Asset URL must be a valid URL.')
      .optional()
      .nullable()
      .or(z.literal('').transform(() => null)),
    scheduledFor: optionalDateSchema.optional(),
    campaignId: z.string().trim().min(1).max(64).optional(),
    status: z.enum(['SCHEDULED', 'PUBLISHED', 'DRAFT']).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update.',
  })

export const approvePostSchema = z.object({
  comment: z.string().trim().max(500, 'Comment is too long.').optional(),
})

export const rejectPostSchema = z.object({
  comment: z
    .string()
    .trim()
    .min(3, 'Please provide a brief comment explaining what needs to change.')
    .max(500, 'Comment is too long.'),
})
