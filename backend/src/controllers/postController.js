import {
  approvePost,
  createPost,
  deletePost,
  getPostById,
  listPosts,
  rejectPost,
  submitPostForReview,
  updatePost,
} from '../services/postService.js'

export async function list(req, res, next) {
  try {
    const posts = await listPosts(req.query)
    return res.status(200).json({
      success: true,
      data: { posts, count: posts.length },
    })
  } catch (err) {
    return next(err)
  }
}

export async function getOne(req, res, next) {
  try {
    const post = await getPostById(req.params.id)
    return res.status(200).json({
      success: true,
      data: { post },
    })
  } catch (err) {
    return next(err)
  }
}

export async function create(req, res, next) {
  try {
    const post = await createPost(req.body, req.user.id)
    return res.status(201).json({
      success: true,
      message: 'Content post created as draft.',
      data: { post },
    })
  } catch (err) {
    return next(err)
  }
}

export async function update(req, res, next) {
  try {
    const post = await updatePost(req.params.id, req.body)
    const message =
      req.body.status === 'PUBLISHED'
        ? 'Post marked as published (simulated — no external platform post was sent).'
        : req.body.status === 'SCHEDULED'
          ? 'Post scheduled successfully.'
          : 'Content post updated.'

    return res.status(200).json({
      success: true,
      message,
      ...(req.body.status === 'PUBLISHED' ? { simulated: true } : {}),
      data: { post },
    })
  } catch (err) {
    return next(err)
  }
}

export async function remove(req, res, next) {
  try {
    const deleted = await deletePost(req.params.id)
    return res.status(200).json({
      success: true,
      message: 'Content post deleted.',
      data: { deleted },
    })
  } catch (err) {
    return next(err)
  }
}

export async function submitReview(req, res, next) {
  try {
    const post = await submitPostForReview(req.params.id, req.user.id)
    return res.status(200).json({
      success: true,
      message: 'Post submitted for review.',
      data: { post },
    })
  } catch (err) {
    return next(err)
  }
}

export async function approve(req, res, next) {
  try {
    const post = await approvePost(req.params.id, req.user.id, req.body.comment)
    return res.status(200).json({
      success: true,
      message: 'Post approved and ready for scheduling.',
      data: { post },
    })
  } catch (err) {
    return next(err)
  }
}

export async function reject(req, res, next) {
  try {
    const post = await rejectPost(req.params.id, req.user.id, req.body.comment)
    return res.status(200).json({
      success: true,
      message: 'Post rejected with review feedback.',
      data: { post },
    })
  } catch (err) {
    return next(err)
  }
}
