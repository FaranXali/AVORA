/**
 * Validates request body/params/query using a Zod schema.
 */
export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source])

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || source,
        message: issue.message,
      }))

      return res.status(400).json({
        success: false,
        message: details[0]?.message || 'Invalid request payload.',
        details,
      })
    }

    req[source] = result.data
    return next()
  }
}
