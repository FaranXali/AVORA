import 'dotenv/config'
import bcrypt from 'bcrypt'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || 'UrbanThreads#2026'
const SALT_ROUNDS = 12

async function main() {
  if (process.env.NODE_ENV === 'production' && !process.env.SEED_DEMO_PASSWORD) {
    throw new Error('Refusing to seed in production without explicit SEED_DEMO_PASSWORD.')
  }

  console.log('Seeding Urban Threads demo workspace...')
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, SALT_ROUNDS)

  // 1. Users: 1 Admin, 1 Marketing Manager, 2 Sales Representatives
  const admin = await prisma.user.upsert({
    where: { email: 'maya@urbanthreads.demo' },
    update: { name: 'Maya Sharma', role: 'ADMIN', title: 'Founder & Admin', isActive: true },
    create: {
      name: 'Maya Sharma',
      email: 'maya@urbanthreads.demo',
      passwordHash,
      role: 'ADMIN',
      title: 'Founder & Admin',
    },
  })

  const marketingManager = await prisma.user.upsert({
    where: { email: 'kabir@urbanthreads.demo' },
    update: {
      name: 'Kabir Rao',
      role: 'MARKETING_MANAGER',
      title: 'Marketing Manager',
      isActive: true,
    },
    create: {
      name: 'Kabir Rao',
      email: 'kabir@urbanthreads.demo',
      passwordHash,
      role: 'MARKETING_MANAGER',
      title: 'Marketing Manager',
    },
  })

  const salesRepOne = await prisma.user.upsert({
    where: { email: 'nina@urbanthreads.demo' },
    update: {
      name: 'Nina Verma',
      role: 'SALES_REP',
      title: 'Senior Sales Representative',
      isActive: true,
    },
    create: {
      name: 'Nina Verma',
      email: 'nina@urbanthreads.demo',
      passwordHash,
      role: 'SALES_REP',
      title: 'Senior Sales Representative',
    },
  })

  const salesRepTwo = await prisma.user.upsert({
    where: { email: 'dev@urbanthreads.demo' },
    update: {
      name: 'Dev Patel',
      role: 'SALES_REP',
      title: 'Sales Representative',
      isActive: true,
    },
    create: {
      name: 'Dev Patel',
      email: 'dev@urbanthreads.demo',
      passwordHash,
      role: 'SALES_REP',
      title: 'Sales Representative',
    },
  })

  // 2. Campaigns for Urban Threads
  const winterDrop = await prisma.campaign.upsert({
    where: { slug: 'urban-threads-winter-capsule' },
    update: {},
    create: {
      name: 'Winter Capsule Drop',
      slug: 'urban-threads-winter-capsule',
      description: 'Heavyweight cotton hoodies and relaxed outerwear launch across Instagram.',
      platform: 'INSTAGRAM',
      status: 'ACTIVE',
      objective: 'Drive direct-to-consumer launch sales and waitlist signups.',
      budgetPlanned: '28000.00',
      startDate: new Date('2026-12-01'),
      endDate: new Date('2026-12-31'),
      ownerId: marketingManager.id,
    },
  })

  const localBoutique = await prisma.campaign.upsert({
    where: { slug: 'urban-threads-boutique-wholesale' },
    update: {},
    create: {
      name: 'Boutique Wholesale Outreach',
      slug: 'urban-threads-boutique-wholesale',
      description: 'Search and LinkedIn outreach targeting independent concept stores.',
      platform: 'GOOGLE_ADS',
      status: 'ACTIVE',
      objective: 'Capture qualified wholesale retail buyer inquiries.',
      budgetPlanned: '20000.00',
      startDate: new Date('2026-11-15'),
      endDate: new Date('2027-01-15'),
      ownerId: marketingManager.id,
    },
  })

  const lookbookEmail = await prisma.campaign.upsert({
    where: { slug: 'urban-threads-lookbook-retention' },
    update: {},
    create: {
      name: 'Lookbook Early Access Flow',
      slug: 'urban-threads-lookbook-retention',
      description: 'Three-part subscriber sequence introducing fabric stories and sizing.',
      platform: 'EMAIL',
      status: 'COMPLETED',
      objective: 'Re-engage repeat buyers ahead of public release.',
      budgetPlanned: '6000.00',
      startDate: new Date('2026-11-20'),
      endDate: new Date('2026-12-05'),
      ownerId: admin.id,
    },
  })

  const creatorShorts = await prisma.campaign.upsert({
    where: { slug: 'urban-threads-creator-styling' },
    update: {},
    create: {
      name: 'Creator Styling Series',
      slug: 'urban-threads-creator-styling',
      description: 'Short-form styling reels with urban fashion creators.',
      platform: 'YOUTUBE',
      status: 'SCHEDULED',
      objective: 'Build top-of-funnel awareness among Gen-Z commuters.',
      budgetPlanned: '11000.00',
      startDate: new Date('2026-12-28'),
      endDate: new Date('2027-01-20'),
      ownerId: marketingManager.id,
    },
  })

  // 3. Content Posts (idempotent lookup by title + campaign)
  const ensurePost = async (data) => {
    const existing = await prisma.contentPost.findFirst({
      where: { title: data.title, campaignId: data.campaignId },
    })
    if (existing) return existing
    return prisma.contentPost.create({ data })
  }

  const post1 = await ensurePost({
    title: 'Heavyweight Fleece Teaser Reel',
    caption: 'Built for late-night city walks. 420 GSM organic cotton drops Friday.',
    channel: 'INSTAGRAM',
    status: 'PUBLISHED',
    format: 'Reel',
    scheduledFor: new Date('2026-12-04T12:30:00Z'),
    publishedAt: new Date('2026-12-04T12:30:00Z'),
    campaignId: winterDrop.id,
    authorId: marketingManager.id,
  })

  const post2 = await ensurePost({
    title: 'Winter Capsule Lookbook Carousel',
    caption: 'Six silhouettes, three muted palettes. Swipe through the full edit.',
    channel: 'INSTAGRAM',
    status: 'APPROVED',
    format: 'Carousel',
    scheduledFor: new Date('2026-12-27T11:00:00Z'),
    campaignId: winterDrop.id,
    authorId: marketingManager.id,
  })

  const post3 = await ensurePost({
    title: 'Wholesale Stockist Deck Ad',
    caption: 'Partner with Urban Threads for Q1. Flexible MOQs for independent boutiques.',
    channel: 'GOOGLE_ADS',
    status: 'PENDING_APPROVAL',
    format: 'Search Ad Copy',
    scheduledFor: new Date('2026-12-29T08:00:00Z'),
    campaignId: localBoutique.id,
    authorId: marketingManager.id,
  })

  const post4 = await ensurePost({
    title: 'Early Access Launch Note',
    caption: 'Subscribers get 24 hours first before the Winter Capsule opens publicly.',
    channel: 'EMAIL',
    status: 'PUBLISHED',
    format: 'Newsletter',
    scheduledFor: new Date('2026-12-01T06:00:00Z'),
    publishedAt: new Date('2026-12-01T06:00:00Z'),
    campaignId: lookbookEmail.id,
    authorId: admin.id,
  })

  await ensurePost({
    title: 'How to Layer Utility Jackets',
    caption: 'Three effortless commuter fits with our new canvas overshirt.',
    channel: 'YOUTUBE',
    status: 'DRAFT',
    format: 'YouTube Short',
    scheduledFor: new Date('2027-01-03T13:00:00Z'),
    campaignId: creatorShorts.id,
    authorId: marketingManager.id,
  })

  // 4. Approvals
  const ensureApproval = async (data) => {
    const existing = await prisma.approval.findFirst({
      where: { contentPostId: data.contentPostId, reviewerId: data.reviewerId },
    })
    if (existing) return existing
    return prisma.approval.create({ data })
  }

  await ensureApproval({
    contentPostId: post1.id,
    reviewerId: admin.id,
    decision: 'APPROVED',
    comment: 'Clean pacing and strong fabric close-ups. Good to publish.',
    decidedAt: new Date('2026-12-03T09:15:00Z'),
  })

  await ensureApproval({
    contentPostId: post2.id,
    reviewerId: admin.id,
    decision: 'APPROVED',
    comment: 'Approved for Friday morning carousel slot.',
    decidedAt: new Date('2026-12-24T16:40:00Z'),
  })

  await ensureApproval({
    contentPostId: post3.id,
    reviewerId: admin.id,
    decision: 'PENDING',
    comment: 'Awaiting final confirmation on MOQ wording.',
  })

  await ensureApproval({
    contentPostId: post4.id,
    reviewerId: marketingManager.id,
    decision: 'APPROVED',
    comment: 'Subject line tested well against repeat buyers.',
    decidedAt: new Date('2026-11-30T14:20:00Z'),
  })

  // 5. Leads assigned to the two sales representatives
  const leadsSeed = [
    {
      fullName: 'Riya Deshmukh',
      email: 'riya@indieedit.demo',
      phone: '+91 98201 11420',
      company: 'The Indie Edit Boutique',
      source: 'GOOGLE_SEARCH',
      status: 'QUALIFIED',
      estimatedValue: '85000.00',
      notes: 'Requested lookbook pricing for 40 winter pieces.',
      campaignId: localBoutique.id,
      assignedToId: salesRepOne.id,
    },
    {
      fullName: 'Arjun Kulkarni',
      email: 'arjun@cornerstreet.demo',
      phone: '+91 98450 22911',
      company: 'Corner Street Apparel',
      source: 'GOOGLE_SEARCH',
      status: 'PROPOSAL',
      estimatedValue: '120000.00',
      notes: 'Proposal shared; waiting on Q1 delivery timeline confirmation.',
      campaignId: localBoutique.id,
      assignedToId: salesRepOne.id,
    },
    {
      fullName: 'Meera Kapoor',
      email: 'meera@studioselect.demo',
      phone: '+91 98112 77834',
      company: 'Studio Select Delhi',
      source: 'INSTAGRAM_ADS',
      status: 'WON',
      estimatedValue: '64000.00',
      notes: 'Signed initial capsule consignment order.',
      campaignId: winterDrop.id,
      assignedToId: salesRepOne.id,
    },
    {
      fullName: 'Siddharth Nair',
      email: 'sid@loomalley.demo',
      phone: '+91 97400 55312',
      company: 'Loom Alley',
      source: 'EMAIL_FLOW',
      status: 'CONTACTED',
      estimatedValue: '42000.00',
      notes: 'Followed up with fabric GSM sample sheet.',
      campaignId: lookbookEmail.id,
      assignedToId: salesRepTwo.id,
    },
    {
      fullName: 'Ananya Sen',
      email: 'ananya@threadhouse.demo',
      phone: '+91 98301 66109',
      company: 'Thread House Kolkata',
      source: 'INSTAGRAM_ADS',
      status: 'NEW',
      estimatedValue: '55000.00',
      notes: 'Inbound DM converted to wholesale inquiry.',
      campaignId: winterDrop.id,
      assignedToId: salesRepTwo.id,
    },
    {
      fullName: 'Vikram Joshi',
      email: 'vikram@atelierbay.demo',
      phone: '+91 98922 88401',
      company: 'Atelier Bay',
      source: 'REFERRAL',
      status: 'QUALIFIED',
      estimatedValue: '96000.00',
      notes: 'Referred by Studio Select. Scheduling sample call.',
      campaignId: localBoutique.id,
      assignedToId: salesRepTwo.id,
    },
  ]

  for (const lead of leadsSeed) {
    const existing = await prisma.lead.findFirst({
      where: { email: lead.email },
    })
    if (!existing) {
      await prisma.lead.create({ data: lead })
    }
  }

  // 6. Campaign Spend Records (Decimal strings)
  const spendsSeed = [
    {
      description: 'Instagram Reels launch boost (Week 1–2)',
      category: 'PAID_SOCIAL',
      amount: '11500.00',
      vendor: 'Meta Platforms',
      spentAt: new Date('2026-12-06'),
      campaignId: winterDrop.id,
      recordedById: marketingManager.id,
    },
    {
      description: 'Instagram Retargeting Carousel',
      category: 'PAID_SOCIAL',
      amount: '8000.00',
      vendor: 'Meta Platforms',
      spentAt: new Date('2026-12-16'),
      campaignId: winterDrop.id,
      recordedById: marketingManager.id,
    },
    {
      description: 'Google Search wholesale keywords',
      category: 'SEARCH_ADS',
      amount: '13800.00',
      vendor: 'Google Ads',
      spentAt: new Date('2026-12-14'),
      campaignId: localBoutique.id,
      recordedById: marketingManager.id,
    },
    {
      description: 'Creator styling deposit (2 creators)',
      category: 'CREATOR_CONTENT',
      amount: '6200.00',
      vendor: 'Freelance Creators',
      spentAt: new Date('2026-12-19'),
      campaignId: creatorShorts.id,
      recordedById: marketingManager.id,
    },
    {
      description: 'ESP monthly newsletter send & automation',
      category: 'EMAIL_RETENTION',
      amount: '3000.00',
      vendor: 'MailFlow Studio',
      spentAt: new Date('2026-12-02'),
      campaignId: lookbookEmail.id,
      recordedById: admin.id,
    },
  ]

  for (const spend of spendsSeed) {
    const existing = await prisma.campaignSpend.findFirst({
      where: { description: spend.description, campaignId: spend.campaignId },
    })
    if (!existing) {
      await prisma.campaignSpend.create({ data: spend })
    }
  }

  // 7. Metric Snapshots (unique by campaignId + snapshotDate)
  const snapshotsSeed = [
    {
      campaignId: winterDrop.id,
      snapshotDate: new Date('2026-12-07T00:00:00Z'),
      impressions: 42500,
      clicks: 1840,
      leadsCount: 64,
      conversions: 18,
      spend: '9800.00',
      revenue: '54200.00',
    },
    {
      campaignId: winterDrop.id,
      snapshotDate: new Date('2026-12-14T00:00:00Z'),
      impressions: 58900,
      clicks: 2490,
      leadsCount: 92,
      conversions: 26,
      spend: '9700.00',
      revenue: '78400.00',
    },
    {
      campaignId: localBoutique.id,
      snapshotDate: new Date('2026-12-07T00:00:00Z'),
      impressions: 12400,
      clicks: 690,
      leadsCount: 31,
      conversions: 8,
      spend: '6900.00',
      revenue: '68000.00',
    },
    {
      campaignId: localBoutique.id,
      snapshotDate: new Date('2026-12-14T00:00:00Z'),
      impressions: 14100,
      clicks: 780,
      leadsCount: 38,
      conversions: 11,
      spend: '6900.00',
      revenue: '92000.00',
    },
    {
      campaignId: lookbookEmail.id,
      snapshotDate: new Date('2026-12-05T00:00:00Z'),
      impressions: 8200,
      clicks: 1320,
      leadsCount: 49,
      conversions: 23,
      spend: '3000.00',
      revenue: '46500.00',
    },
  ]

  for (const snap of snapshotsSeed) {
    await prisma.metricSnapshot.upsert({
      where: {
        campaignId_snapshotDate: {
          campaignId: snap.campaignId,
          snapshotDate: snap.snapshotDate,
        },
      },
      update: snap,
      create: snap,
    })
  }

  console.log('Seed complete for Urban Threads.')
  console.log('Demo accounts created:')
  console.log('  - ADMIN:             maya@urbanthreads.demo')
  console.log('  - MARKETING_MANAGER: kabir@urbanthreads.demo')
  console.log('  - SALES_REP:         nina@urbanthreads.demo')
  console.log('  - SALES_REP:         dev@urbanthreads.demo')
  console.log(
    process.env.SEED_DEMO_PASSWORD
      ? '  (Password set from SEED_DEMO_PASSWORD env var)'
      : '  (Default dev demo password: set SEED_DEMO_PASSWORD to customize; see backend/prisma/seed.js)'
  )
}

main()
  .catch((err) => {
    console.error('Seed failed:', err)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
