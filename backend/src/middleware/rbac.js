/**
 * Enforces that the authenticated user holds one of the permitted roles.
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      })
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action.',
      })
    }

    return next()
  }
}

/**
 * Allows access if the user holds an allowed role OR is requesting their own resource ID.
 */
export function requireSelfOrRoles(paramName, ...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      })
    }

    const targetId = req.params[paramName]
    if (req.user.id === targetId || allowedRoles.includes(req.user.role)) {
      return next()
    }

    return res.status(403).json({
      success: false,
      message: 'You do not have permission to access this resource.',
    })
  }
}
