import { env } from '../config/env.js'
import {
  authenticateUser,
  getAuthenticatedUser,
  registerUser,
} from '../services/authService.js'

function regenerateSession(req) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) return reject(err)
      return resolve()
    })
  })
}

function saveSession(req) {
  return new Promise((resolve, reject) => {
    req.session.save((err) => {
      if (err) return reject(err)
      return resolve()
    })
  })
}

function destroySession(req) {
  return new Promise((resolve, reject) => {
    if (!req.session) return resolve()
    req.session.destroy((err) => {
      if (err) return reject(err)
      return resolve()
    })
  })
}

export async function register(req, res, next) {
  try {
    const user = await registerUser(req.body)

    await regenerateSession(req)
    req.session.userId = user.id
    req.session.role = user.role
    await saveSession(req)

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      data: { user },
    })
  } catch (err) {
    return next(err)
  }
}

export async function login(req, res, next) {
  try {
    const user = await authenticateUser(req.body)

    await regenerateSession(req)
    req.session.userId = user.id
    req.session.role = user.role
    await saveSession(req)

    return res.status(200).json({
      success: true,
      message: 'Signed in successfully.',
      data: { user },
    })
  } catch (err) {
    return next(err)
  }
}

export async function logout(req, res, next) {
  try {
    await destroySession(req)
    res.clearCookie(env.sessionCookieName, {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.isProduction,
      path: '/',
    })

    return res.status(200).json({
      success: true,
      message: 'Signed out successfully.',
    })
  } catch (err) {
    return next(err)
  }
}

export async function me(req, res, next) {
  try {
    const user = await getAuthenticatedUser(req.user.id)
    return res.status(200).json({
      success: true,
      data: { user },
    })
  } catch (err) {
    return next(err)
  }
}
