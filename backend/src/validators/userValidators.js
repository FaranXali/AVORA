import { z } from 'zod'

export const userIdParamSchema = z.object({
  id: z.string().trim().min(1, 'User ID is required.').max(64),
})

export const listUsersQuerySchema = z.object({
  role: z.enum(['ADMIN', 'MARKETING_MANAGER', 'SALES_REP']).optional(),
  activeOnly: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
})
