import { prisma } from '../config/prisma.js'
import { AppError } from '../middleware/errorHandler.js'

const POST_INCLUDE = {
  campaign: {
    select: {
      id: true,
      name: true,
      platform: true,
      status: true,
    },
  },
  author: {
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  },
  approvals: {
    orderBy: { createdAt: 'desc' },
    include: {
      reviewer: {
        select: {
          id: true,
          name: true,
          role: true,
        },
      },
    },
  },
}

export async function listPosts(filters = {}) {
  const { campaignId, channel, status, from, to, search } = filters

  const where = {
    ...(campaignId ? { campaignId } : {}),
    ...(channel ? { channel } : {}),
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { caption: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
    ...(from || to
      ? {
          scheduledFor: {
            ...(from ? { gte: from } : {}),
            ...(to ? { lte: to } : {}),
          },
        }
      : {}),
  }

  return prisma.contentPost.findMany({
    where,
    include: POST_INCLUDE,
    orderBy: [{ scheduledFor: 'asc' }, { createdAt: 'desc' }],
  })
}

export async function getPostById(id) {
  const post = await prisma.contentPost.findUnique({
    where: { id },
    include: POST_INCLUDE,
  })

  if (!post) {
    throw new AppError(404, 'Content post not found.')
  }

  return post
}

export async function createPost(payload, authorId) {
  const campaign = await prisma.campaign.findUnique({
    where: { id: payload.campaignId },
    select: { id: true },
  })

  if (!campaign) {
    throw new AppError(404, 'Associated campaign not found.')
  }

  return prisma.contentPost.create({
    data: {
      title: payload.title,
      caption: payload.caption || null,
      channel: payload.channel,
      format: payload.format || 'Image',
      assetUrl: payload.assetUrl || null,
      scheduledFor: payload.scheduledFor || null,
      status: 'DRAFT',
      campaignId: payload.campaignId,
      authorId,
    },
    include: POST_INCLUDE,
  })
}

export async function updatePost(id, payload) {
  const existing = await prisma.contentPost.findUnique({
    where: { id },
    select: { id: true, status: true, scheduledFor: true },
  })

  if (!existing) {
    throw new AppError(404, 'Content post not found.')
  }

  if (payload.campaignId) {
    const campaign = await prisma.campaign.findUnique({
      where: { id: payload.campaignId },
      select: { id: true },
    })
    if (!campaign) {
      throw new AppError(404, 'Associated campaign not found.')
    }
  }

  let nextPublishedAt = undefined
  if (payload.status) {
    if (payload.status === 'SCHEDULED') {
      if (!['APPROVED', 'SCHEDULED'].includes(existing.status)) {
        throw new AppError(
          400,
          'Only approved posts can be scheduled. Submit for review and obtain approval first.'
        )
      }
      const targetDate =
        payload.scheduledFor !== undefined ? payload.scheduledFor : existing.scheduledFor
      if (!targetDate) {
        throw new AppError(400, 'Select a scheduled date and time before scheduling this post.')
      }
    }

    if (payload.status === 'PUBLISHED') {
      if (!['APPROVED', 'SCHEDULED'].includes(existing.status)) {
        throw new AppError(
          400,
          'Only approved or scheduled posts can be marked as published (simulated).'
        )
      }
      nextPublishedAt = new Date()
    }

    if (payload.status === 'DRAFT' && existing.status === 'PUBLISHED') {
      throw new AppError(400, 'Published posts cannot be reverted to draft.')
    }
  }

  return prisma.contentPost.update({
    where: { id },
    data: {
      ...(payload.title !== undefined ? { title: payload.title } : {}),
      ...(payload.caption !== undefined ? { caption: payload.caption || null } : {}),
      ...(payload.channel !== undefined ? { channel: payload.channel } : {}),
      ...(payload.format !== undefined ? { format: payload.format } : {}),
      ...(payload.assetUrl !== undefined ? { assetUrl: payload.assetUrl || null } : {}),
      ...(payload.scheduledFor !== undefined ? { scheduledFor: payload.scheduledFor } : {}),
      ...(payload.campaignId !== undefined ? { campaignId: payload.campaignId } : {}),
      ...(payload.status !== undefined ? { status: payload.status } : {}),
      ...(nextPublishedAt !== undefined ? { publishedAt: nextPublishedAt } : {}),
    },
    include: POST_INCLUDE,
  })
}

export async function deletePost(id) {
  const existing = await prisma.contentPost.findUnique({
    where: { id },
    select: { id: true, title: true },
  })

  if (!existing) {
    throw new AppError(404, 'Content post not found.')
  }

  await prisma.contentPost.delete({ where: { id } })
  return existing
}

export async function submitPostForReview(id, actorId) {
  const existing = await prisma.contentPost.findUnique({
    where: { id },
    select: { id: true, status: true },
  })

  if (!existing) {
    throw new AppError(404, 'Content post not found.')
  }

  if (!['DRAFT', 'CHANGES_REQUESTED'].includes(existing.status)) {
    throw new AppError(
      400,
      'Only draft or rejected posts can be submitted for review.'
    )
  }

  const [updated] = await prisma.$transaction([
    prisma.contentPost.update({
      where: { id },
      data: { status: 'PENDING_APPROVAL' },
      include: POST_INCLUDE,
    }),
    prisma.approval.create({
      data: {
        contentPostId: id,
        reviewerId: actorId,
        decision: 'PENDING',
        comment: 'Submitted for review.',
      },
    }),
  ])

  return getPostById(updated.id)
}

export async function approvePost(id, reviewerId, comment) {
  const existing = await prisma.contentPost.findUnique({
    where: { id },
    select: { id: true, status: true },
  })

  if (!existing) {
    throw new AppError(404, 'Content post not found.')
  }

  if (existing.status !== 'PENDING_APPROVAL') {
    throw new AppError(400, 'Only posts pending review can be approved.')
  }

  await prisma.$transaction([
    prisma.contentPost.update({
      where: { id },
      data: { status: 'APPROVED' },
    }),
    prisma.approval.create({
      data: {
        contentPostId: id,
        reviewerId,
        decision: 'APPROVED',
        comment: comment || 'Approved for scheduling.',
        decidedAt: new Date(),
      },
    }),
  ])

  return getPostById(id)
}

export async function rejectPost(id, reviewerId, comment) {
  const existing = await prisma.contentPost.findUnique({
    where: { id },
    select: { id: true, status: true },
  })

  if (!existing) {
    throw new AppError(404, 'Content post not found.')
  }

  if (existing.status !== 'PENDING_APPROVAL') {
    throw new AppError(400, 'Only posts pending review can be rejected.')
  }

  await prisma.$transaction([
    prisma.contentPost.update({
      where: { id },
      data: { status: 'CHANGES_REQUESTED' },
    }),
    prisma.approval.create({
      data: {
        contentPostId: id,
        reviewerId,
        decision: 'REJECTED',
        comment,
        decidedAt: new Date(),
      },
    }),
  ])

  return getPostById(id)
}
