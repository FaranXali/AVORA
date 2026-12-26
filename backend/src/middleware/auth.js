import { prisma } from '../config/prisma.js'
import { toSafeUser } from '../services/userService.js'

/**
 * Verifies an active server-managed session and loads the fresh user record from PostgreSQL.
 */
export async function requireAuth(req, res, next) {
  try {
    const userId = req.session?.userId

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in to continue.',
      })
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!user || !user.isActive) {
      req.session.destroy(() => {})
      return res.status(401).json({
        success: false,
        message: 'Your session is no longer valid. Please sign in again.',
      })
    }

    req.user = toSafeUser(user)
    return next()
  } catch (err) {
    return next(err)
  }
}
