import { env } from '../config/env.js'

export class AppError extends Error {
  constructor(statusCode, message, code = undefined) {
    super(message)
    this.statusCode = statusCode
    this.code = code
  }
}

export function notFoundHandler(req, res) {
  return res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
}

export function errorHandler(err, req, res, _next) {
  // Invalid JSON body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Malformed JSON request body.',
    })
  }

  // Known Prisma errors
  if (err?.code === 'P2002') {
    return res.status(409).json({
      success: false,
      message: 'A record with that unique value already exists.',
    })
  }

  if (err?.code === 'P2025') {
    return res.status(404).json({
      success: false,
      message: 'Requested record was not found.',
    })
  }

  // Custom application errors
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.code ? { code: err.code } : {}),
    })
  }

  // Never log secrets or leak stack traces in production
  console.error(`[API Error] ${req.method} ${req.originalUrl}:`, err?.message || err)

  return res.status(500).json({
    success: false,
    message: 'An unexpected server error occurred.',
    ...(env.isProduction ? {} : { debug: err?.message }),
  })
}
