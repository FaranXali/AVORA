import { getUserById, listUsers } from '../services/userService.js'

export async function getUsers(req, res, next) {
  try {
    const users = await listUsers(req.query)
    return res.status(200).json({
      success: true,
      data: { users, count: users.length },
    })
  } catch (err) {
    return next(err)
  }
}

export async function getUser(req, res, next) {
  try {
    const user = await getUserById(req.params.id)
    return res.status(200).json({
      success: true,
      data: { user },
    })
  } catch (err) {
    return next(err)
  }
}
