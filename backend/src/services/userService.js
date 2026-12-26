import { prisma } from '../config/prisma.js'
import { AppError } from '../middleware/errorHandler.js'

export const SAFE_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  title: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
}

export function buildInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'AV'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function toSafeUser(user) {
  if (!user) return null
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    title: user.title,
    initials: buildInitials(user.name),
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

export async function listUsers({ role, activeOnly } = {}) {
  const where = {
    ...(role ? { role } : {}),
    ...(activeOnly ? { isActive: true } : {}),
  }

  const users = await prisma.user.findMany({
    where,
    select: SAFE_USER_SELECT,
    orderBy: [{ role: 'asc' }, { name: 'asc' }],
  })

  return users.map(toSafeUser)
}

export async function getUserById(id) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      ...SAFE_USER_SELECT,
      _count: {
        select: {
          ownedCampaigns: true,
          assignedLeads: true,
          createdPosts: true,
        },
      },
    },
  })

  if (!user) {
    throw new AppError(404, 'User not found.')
  }

  return {
    ...toSafeUser(user),
    stats: {
      ownedCampaigns: user._count.ownedCampaigns,
      assignedLeads: user._count.assignedLeads,
      createdPosts: user._count.createdPosts,
    },
  }
}
