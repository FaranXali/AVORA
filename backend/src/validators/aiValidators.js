import { z } from 'zod'
import { CAMPAIGN_PLATFORMS } from './campaignValidators.js'

export const AI_TONES = [
  'Professional',
  'Friendly',
  'Creative',
  'Persuasive',
  'Humorous',
  'Minimal',
]

export const generateAiSchema = z.object({
  product: z
    .string()
    .trim()
    .min(2, 'Describe your product or service.')
    .max(200, 'Product description is too long.'),
  platform: z.enum(CAMPAIGN_PLATFORMS),
  targetAudience: z
    .string()
    .trim()
    .min(2, 'Describe your target audience.')
    .max(200, 'Target audience is too long.'),
  objective: z
    .string()
    .trim()
    .min(2, 'Enter a campaign objective.')
    .max(200, 'Objective is too long.'),
  tone: z.enum(AI_TONES),
  instructions: z.string().trim().max(600, 'Additional instructions are too long.').optional(),
  campaignId: z.string().trim().max(64).optional().nullable(),
  variationSeed: z.number().int().min(0).max(100000).optional(),
})
