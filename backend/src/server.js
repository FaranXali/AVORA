import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import session from 'express-session'
import { assertRequiredEnv, env } from './config/env.js'
import { prisma } from './config/prisma.js'
import { PrismaSessionStore } from './config/sessionStore.js'
import apiRoutes from './routes/index.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'

export function createApp() {
  assertRequiredEnv()

  const app = express()

  if (env.isProduction) {
    app.set('trust proxy', 1)
  }

  // Security & CORS middleware
  app.use(helmet())
  app.use(
    cors({
      origin: env.frontendOrigin.split(',').map((origin) => origin.trim()),
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  )

  app.use(express.json({ limit: '1mb' }))
  app.use(express.urlencoded({ extended: false, limit: '1mb' }))
  app.use(cookieParser())

  // Server-managed session stored in PostgreSQL
  app.use(
    session({
      name: env.sessionCookieName,
      secret: env.sessionSecret,
      store: new PrismaSessionStore(),
      resave: false,
      saveUninitialized: false,
      rolling: true,
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: env.isProduction,
        maxAge: env.sessionMaxAgeMs,
        path: '/',
      },
    })
  )

  // API routes
  app.use('/api', apiRoutes)

  // Error handling
  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}

async function startServer() {
  const app = createApp()

  const server = app.listen(env.port, () => {
    console.log(`AVORA backend listening on http://localhost:${env.port} (${env.nodeEnv})`)
  })

  const shutdown = async (signal) => {
    console.log(`${signal} received. Closing server...`)
    server.close(async () => {
      await prisma.$disconnect()
      process.exit(0)
    })
  }

  process.on('SIGINT', () => shutdown('SIGINT'))
  process.on('SIGTERM', () => shutdown('SIGTERM'))
}

startServer().catch((err) => {
  console.error('Failed to start AVORA backend:', err.message)
  process.exit(1)
})
