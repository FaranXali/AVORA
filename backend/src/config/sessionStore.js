import session from 'express-session'
import { prisma } from './prisma.js'
import { env } from './env.js'

/**
 * Server-managed session store persisted in PostgreSQL via Prisma's Session model.
 */
export class PrismaSessionStore extends session.Store {
  constructor() {
    super()
  }

  getExpirationDate(sessionData) {
    const cookieExpires = sessionData?.cookie?.expires
    if (cookieExpires) {
      return new Date(cookieExpires)
    }
    const maxAge = sessionData?.cookie?.maxAge ?? env.sessionMaxAgeMs
    return new Date(Date.now() + maxAge)
  }

  async get(sid, callback) {
    try {
      const record = await prisma.session.findUnique({ where: { sid } })
      if (!record) {
        return callback(null, null)
      }
      if (record.expiresAt.getTime() <= Date.now()) {
        await prisma.session.delete({ where: { sid } }).catch(() => {})
        return callback(null, null)
      }
      return callback(null, record.data)
    } catch (err) {
      return callback(err)
    }
  }

  async set(sid, sessionData, callback) {
    try {
      const expiresAt = this.getExpirationDate(sessionData)
      const userId = typeof sessionData?.userId === 'string' ? sessionData.userId : null

      await prisma.session.upsert({
        where: { sid },
        update: {
          data: sessionData,
          expiresAt,
          userId,
        },
        create: {
          sid,
          data: sessionData,
          expiresAt,
          userId,
        },
      })
      return callback?.(null)
    } catch (err) {
      return callback?.(err)
    }
  }

  async touch(sid, sessionData, callback) {
    try {
      const expiresAt = this.getExpirationDate(sessionData)
      await prisma.session.update({
        where: { sid },
        data: { expiresAt },
      })
      return callback?.(null)
    } catch (err) {
      // Ignore missing session record on touch so express-session does not crash
      if (err?.code === 'P2025') {
        return callback?.(null)
      }
      return callback?.(err)
    }
  }

  async destroy(sid, callback) {
    try {
      await prisma.session.delete({ where: { sid } }).catch((err) => {
        if (err?.code !== 'P2025') throw err
      })
      return callback?.(null)
    } catch (err) {
      return callback?.(err)
    }
  }
}
