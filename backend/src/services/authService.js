import bcrypt from 'bcrypt'
import { prisma } from '../config/prisma.js'
import { AppError } from '../middleware/errorHandler.js'
import { toSafeUser } from './userService.js'

const SALT_ROUNDS = 12

export async function registerUser({ name, email, password, title }) {
  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  })

  if (existing) {
    throw new AppError(409, 'An account with this email already exists.')
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS)

  // Public registration is always scoped to the least-privileged role (SALES_REP).
  // Elevated roles (ADMIN, MARKETING_MANAGER) must be assigned by an administrator.
  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: 'SALES_REP',
      title: title || 'Sales Representative',
    },
  })

  return toSafeUser(user)
}

export async function authenticateUser({ email, password }) {
  const user = await prisma.user.findUnique({
    where: { email },
  })

  if (!user) {
    throw new AppError(401, 'Invalid email or password.')
  }

  if (!user.isActive) {
    throw new AppError(403, 'This account has been deactivated. Contact your admin.')
  }

  const passwordValid = await bcrypt.compare(password, user.passwordHash)
  if (!passwordValid) {
    throw new AppError(401, 'Invalid email or password.')
  }

  return toSafeUser(user)
}

export async function getAuthenticatedUser(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  })

  if (!user || !user.isActive) {
    throw new AppError(401, 'Session user is no longer active.')
  }

  return toSafeUser(user)
}
