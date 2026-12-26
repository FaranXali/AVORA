import crypto from 'node:crypto'
import { prisma } from '../config/prisma.js'
import { AppError } from '../middleware/errorHandler.js'

const OWNER_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  title: true,
}

function slugify(name) {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
  const suffix = crypto.randomBytes(3).toString('hex')
  return `${base || 'campaign'}-${suffix}`
}

function serializeCampaign(campaign) {
  if (!campaign) return null
  return {
    id: campaign.id,
    name: campaign.name,
    slug: campaign.slug,
    description: campaign.description,
    objective: campaign.objective,
    targetAudience: campaign.targetAudience ?? null,
    platform: campaign.platform,
    status: campaign.status,
    budgetPlanned: campaign.budgetPlanned !== undefined ? Number(campaign.budgetPlanned) : 0,
    startDate: campaign.startDate,
    endDate: campaign.endDate,
    ownerId: campaign.ownerId,
    owner: campaign.owner || undefined,
    counts: campaign._count
      ? {
          contentPosts: campaign._count.contentPosts ?? 0,
          leads: campaign._count.leads ?? 0,
          metricSnapshots: campaign._count.metricSnapshots ?? 0,
        }
      : undefined,
    createdAt: campaign.createdAt,
    updatedAt: campaign.updatedAt,
  }
}

export async function listCampaigns(filters = {}) {
  const { search, platform, status, sortBy = 'createdAt', sortOrder = 'desc' } = filters

  const where = {
    ...(platform ? { platform } : {}),
    ...(status ? { status } : {}),
    ...(search
      ? {
          name: {
            contains: search,
            mode: 'insensitive',
          },
        }
      : {}),
  }

  const orderBy = { [sortBy]: sortOrder }

  const campaigns = await prisma.campaign.findMany({
    where,
    include: {
      owner: { select: OWNER_SELECT },
      _count: {
        select: {
          contentPosts: true,
          leads: true,
          metricSnapshots: true,
        },
      },
    },
    orderBy,
  })

  return campaigns.map(serializeCampaign)
}

export async function getCampaignById(id) {
  const campaign = await prisma.campaign.findUnique({
    where: { id },
    include: {
      owner: { select: OWNER_SELECT },
      contentPosts: {
        orderBy: [{ scheduledFor: 'asc' }, { createdAt: 'desc' }],
        include: {
          author: { select: { id: true, name: true, role: true } },
          _count: { select: { approvals: true } },
        },
      },
      metricSnapshots: {
        orderBy: { snapshotDate: 'asc' },
      },
      _count: {
        select: {
          contentPosts: true,
          leads: true,
          metricSnapshots: true,
        },
      },
    },
  })

  if (!campaign) {
    throw new AppError(404, 'Campaign not found.')
  }

  const snapshots = campaign.metricSnapshots || []
  const hasMetrics = snapshots.length > 0

  const metricsSummary = hasMetrics
    ? snapshots.reduce(
        (acc, snap) => ({
          impressions: acc.impressions + snap.impressions,
          clicks: acc.clicks + snap.clicks,
          leadsCount: acc.leadsCount + snap.leadsCount,
          conversions: acc.conversions + snap.conversions,
          spend: Number((acc.spend + Number(snap.spend)).toFixed(2)),
          revenue: Number((acc.revenue + Number(snap.revenue)).toFixed(2)),
        }),
        { impressions: 0, clicks: 0, leadsCount: 0, conversions: 0, spend: 0, revenue: 0 }
      )
    : null

  return {
    ...serializeCampaign(campaign),
    contentPosts: campaign.contentPosts,
    metrics: hasMetrics
      ? {
          summary: metricsSummary,
          snapshots: snapshots.map((s) => ({
            id: s.id,
            snapshotDate: s.snapshotDate,
            impressions: s.impressions,
            clicks: s.clicks,
            leadsCount: s.leadsCount,
            conversions: s.conversions,
            spend: Number(s.spend),
            revenue: Number(s.revenue),
          })),
        }
      : null,
  }
}

export async function createCampaign(payload, ownerId) {
  const created = await prisma.campaign.create({
    data: {
      name: payload.name,
      slug: slugify(payload.name),
      description: payload.description || null,
      objective: payload.objective,
      targetAudience: payload.targetAudience || null,
      platform: payload.platform,
      status: payload.status || 'DRAFT',
      budgetPlanned: payload.budgetPlanned,
      startDate: payload.startDate || null,
      endDate: payload.endDate || null,
      ownerId,
    },
    include: {
      owner: { select: OWNER_SELECT },
      _count: {
        select: {
          contentPosts: true,
          leads: true,
          metricSnapshots: true,
        },
      },
    },
  })

  return serializeCampaign(created)
}

export async function updateCampaign(id, payload) {
  const existing = await prisma.campaign.findUnique({
    where: { id },
    select: { id: true, startDate: true, endDate: true },
  })

  if (!existing) {
    throw new AppError(404, 'Campaign not found.')
  }

  const effectiveStart = payload.startDate !== undefined ? payload.startDate : existing.startDate
  const effectiveEnd = payload.endDate !== undefined ? payload.endDate : existing.endDate
  if (effectiveStart && effectiveEnd && effectiveEnd < effectiveStart) {
    throw new AppError(400, 'End date cannot precede start date.')
  }

  const updated = await prisma.campaign.update({
    where: { id },
    data: {
      ...(payload.name !== undefined ? { name: payload.name } : {}),
      ...(payload.description !== undefined ? { description: payload.description || null } : {}),
      ...(payload.objective !== undefined ? { objective: payload.objective } : {}),
      ...(payload.targetAudience !== undefined
        ? { targetAudience: payload.targetAudience || null }
        : {}),
      ...(payload.platform !== undefined ? { platform: payload.platform } : {}),
      ...(payload.budgetPlanned !== undefined ? { budgetPlanned: payload.budgetPlanned } : {}),
      ...(payload.startDate !== undefined ? { startDate: payload.startDate } : {}),
      ...(payload.endDate !== undefined ? { endDate: payload.endDate } : {}),
    },
    include: {
      owner: { select: OWNER_SELECT },
      _count: {
        select: {
          contentPosts: true,
          leads: true,
          metricSnapshots: true,
        },
      },
    },
  })

  return serializeCampaign(updated)
}

export async function updateCampaignStatus(id, status) {
  const existing = await prisma.campaign.findUnique({
    where: { id },
    select: { id: true },
  })

  if (!existing) {
    throw new AppError(404, 'Campaign not found.')
  }

  const updated = await prisma.campaign.update({
    where: { id },
    data: { status },
    include: {
      owner: { select: OWNER_SELECT },
      _count: {
        select: {
          contentPosts: true,
          leads: true,
          metricSnapshots: true,
        },
      },
    },
  })

  return serializeCampaign(updated)
}

export async function deleteCampaign(id) {
  const existing = await prisma.campaign.findUnique({
    where: { id },
    select: { id: true, name: true },
  })

  if (!existing) {
    throw new AppError(404, 'Campaign not found.')
  }

  await prisma.campaign.delete({ where: { id } })
  return { id: existing.id, name: existing.name }
}
