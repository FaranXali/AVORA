export const DEMO_USER = {
  name: 'Alex Mercer',
  firstName: 'Alex',
  role: 'Founder · Demo Workspace',
  company: 'Kiln & Craft Co.',
  email: 'alex@kilnandcraft.demo',
  initials: 'AM',
}

export const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/',
    icon: 'LayoutDashboard',
    breadcrumb: 'Overview',
    subtitle: 'Cross-channel summary and daily momentum.',
  },
  {
    id: 'campaigns',
    label: 'Campaigns',
    path: '/campaigns',
    icon: 'Megaphone',
    breadcrumb: 'Growth / Campaigns',
    subtitle: 'Plan, launch, and monitor multi-channel marketing pushes.',
  },
  {
    id: 'calendar',
    label: 'Content Calendar',
    path: '/calendar',
    icon: 'CalendarDays',
    breadcrumb: 'Planning / Content Calendar',
    subtitle: 'Coordinate posts, reels, newsletters, and launch beats.',
  },
  {
    id: 'ai-studio',
    label: 'AI Studio',
    path: '/ai-studio',
    icon: 'Sparkles',
    breadcrumb: 'Creative / AI Studio',
    subtitle: 'Draft campaign angles, ad copy, and brand-aligned captions.',
  },
  {
    id: 'leads',
    label: 'Leads',
    path: '/leads',
    icon: 'Users',
    breadcrumb: 'Pipeline / Leads',
    subtitle: 'Capture, qualify, and follow up with incoming prospects.',
  },
  {
    id: 'budget',
    label: 'Budget',
    path: '/budget',
    icon: 'Wallet',
    breadcrumb: 'Finance / Budget',
    subtitle: 'Track planned spend, actual pacing, and remaining runway.',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    path: '/analytics',
    icon: 'BarChart3',
    breadcrumb: 'Insights / Analytics',
    subtitle: 'Measure channel ROI, conversions, and audience trends.',
  },
  {
    id: 'settings',
    label: 'Settings',
    path: '/settings',
    icon: 'Settings',
    breadcrumb: 'Workspace / Settings',
    subtitle: 'Manage brand voice, team access, and connected channels.',
  },
]

export const DEMO_NOTIFICATIONS = [
  {
    id: 'n1',
    title: 'Campaign brief approved',
    detail: 'Monsoon Drop Launch moved to Live status.',
    time: '12m ago',
    unread: true,
  },
  {
    id: 'n2',
    title: '14 new demo leads captured',
    detail: 'Instagram Reels form recorded a strong morning spike.',
    time: '1h ago',
    unread: true,
  },
  {
    id: 'n3',
    title: 'Budget pacing check',
    detail: '65% of your monthly ₹65,000 demo budget is allocated.',
    time: '3h ago',
    unread: false,
  },
]

export const DASHBOARD_KPIS = [
  {
    id: 'active-campaigns',
    label: 'Active Campaigns',
    value: '8',
    suffix: '',
    delta: '+2 this month',
    context: 'Across Instagram, Google & Email',
    variant: 'coral',
    tag: 'Live',
  },
  {
    id: 'total-leads',
    label: 'Total Leads',
    value: '324',
    suffix: '',
    delta: '+18.4%',
    context: 'Vs. previous 30-day cycle',
    variant: 'ink',
    tag: 'Pipeline',
  },
  {
    id: 'total-spend',
    label: 'Total Spend',
    value: '₹42,500',
    suffix: '',
    delta: '65% used',
    context: 'Of ₹65,000 planned demo budget',
    variant: 'peach',
    tag: 'Pacing',
  },
  {
    id: 'conversions',
    label: 'Conversions',
    value: '86',
    suffix: '',
    delta: '26.5% rate',
    context: 'Qualified orders & demo bookings',
    variant: 'light',
    tag: 'HIT',
  },
]

export const PERFORMANCE_DATA = {
  '30d': [
    { period: 'Wk 1', leads: 58, conversions: 14, spend: 8200 },
    { period: 'Wk 2', leads: 72, conversions: 19, spend: 9600 },
    { period: 'Wk 3', leads: 68, conversions: 18, spend: 10400 },
    { period: 'Wk 4', leads: 84, conversions: 23, spend: 9100 },
    { period: 'Now', leads: 42, conversions: 12, spend: 5200 },
  ],
  '7d': [
    { period: 'Mon', leads: 38, conversions: 9, spend: 5100 },
    { period: 'Tue', leads: 46, conversions: 12, spend: 6400 },
    { period: 'Wed', leads: 41, conversions: 11, spend: 5800 },
    { period: 'Thu', leads: 53, conversions: 14, spend: 6900 },
    { period: 'Fri', leads: 61, conversions: 17, spend: 7600 },
    { period: 'Sat', leads: 49, conversions: 13, spend: 5900 },
    { period: 'Sun', leads: 36, conversions: 10, spend: 4800 },
  ],
  '90d': [
    { period: 'Oct', leads: 210, conversions: 52, spend: 34800 },
    { period: 'Nov', leads: 268, conversions: 69, spend: 39200 },
    { period: 'Dec', leads: 324, conversions: 86, spend: 42500 },
  ],
}

export const BUDGET_OVERVIEW = {
  planned: 65000,
  spent: 42500,
  remaining: 22500,
  utilizationPct: 65,
  channels: [
    { name: 'Paid Social', spent: 19500, planned: 28000 },
    { name: 'Search Ads', spent: 13800, planned: 20000 },
    { name: 'Creator & Content', spent: 6200, planned: 11000 },
    { name: 'Email & Retention', spent: 3000, planned: 6000 },
  ],
}

export const RECENT_CAMPAIGNS = [
  {
    id: 'c1',
    name: 'Winter Ceramic Drop',
    platform: 'Instagram Ads',
    status: 'Active',
    budget: '₹14,000',
    performance: '3.4× ROAS',
    leads: 112,
  },
  {
    id: 'c2',
    name: 'Local Search — Studio Visits',
    platform: 'Google Search',
    status: 'Active',
    budget: '₹12,500',
    performance: '29% CVR',
    leads: 84,
  },
  {
    id: 'c3',
    name: 'Early Access Newsletter',
    platform: 'Email Flow',
    status: 'Completed',
    budget: '₹3,000',
    performance: '44% Open',
    leads: 58,
  },
  {
    id: 'c4',
    name: 'Creator Unboxing Series',
    platform: 'YouTube Shorts',
    status: 'Active',
    budget: '₹9,500',
    performance: '2.8× ROAS',
    leads: 46,
  },
  {
    id: 'c5',
    name: 'Retargeting Warm Visitors',
    platform: 'Meta Ads',
    status: 'Scheduled',
    budget: '₹3,500',
    performance: 'Pending',
    leads: 24,
  },
]

export const RECENT_ACTIVITY = [
  {
    id: 'a1',
    index: '01',
    type: 'campaign',
    title: 'New campaign created',
    description: '"Winter Ceramic Drop" launched on Instagram Ads with a ₹14,000 cap.',
    time: '18 mins ago',
  },
  {
    id: 'a2',
    index: '02',
    type: 'lead',
    title: 'Lead added',
    description: 'Priya Nair submitted a studio wholesale inquiry via Google Search.',
    time: '1 hour ago',
  },
  {
    id: 'a3',
    index: '03',
    type: 'content',
    title: 'Content approved',
    description: 'Carousel set "Behind the Glaze" approved for Friday scheduling.',
    time: '3 hours ago',
  },
  {
    id: 'a4',
    index: '04',
    type: 'budget',
    title: 'Budget updated',
    description: 'Search Ads monthly ceiling adjusted by +₹2,500 to capture peak demand.',
    time: 'Yesterday',
  },
  {
    id: 'a5',
    index: '05',
    type: 'lead',
    title: 'Lead added',
    description: 'Rohan Mehta joined the Early Access waitlist through Email Flow.',
    time: 'Yesterday',
  },
]

export const MODULE_PREVIEWS = {
  campaigns: {
    eyebrow: 'Campaigns Module',
    headline: 'Every launch, cleanly orchestrated.',
    description:
      'Milestone 1 establishes the visual shell. In upcoming milestones, this workspace will house live campaign creation, multi-channel status boards, and performance diagnostics.',
    metrics: [
      { label: 'Active Slots', value: '08', note: 'Demo placeholder' },
      { label: 'Scheduled Briefs', value: '03', note: 'Demo placeholder' },
      { label: 'Drafts Ready', value: '05', note: 'Demo placeholder' },
    ],
    capabilities: [
      {
        index: '01',
        title: 'Unified campaign builder',
        copy: 'Define objective, target audience, creative assets, and spend caps in one editorial flow.',
      },
      {
        index: '02',
        title: 'Channel pacing visibility',
        copy: 'Spot over-spending or under-performing ad sets across Meta, Google, YouTube, and Email.',
      },
      {
        index: '03',
        title: 'Approval checkpoints',
        copy: 'Keep small-team reviews crisp with lightweight draft, review, scheduled, and live states.',
      },
    ],
    previewTitle: 'Upcoming campaign workspace layout',
    previewRows: [
      { col1: 'Winter Ceramic Drop', col2: 'Instagram Ads', col3: 'Active', col4: '₹14,000' },
      { col1: 'Local Search — Studio Visits', col2: 'Google Search', col3: 'Active', col4: '₹12,500' },
      { col1: 'Retargeting Warm Visitors', col2: 'Meta Ads', col3: 'Scheduled', col4: '₹3,500' },
    ],
  },
  calendar: {
    eyebrow: 'Content Calendar',
    headline: 'Publish with rhythm, not chaos.',
    description:
      'This route is scaffolded for Milestone 1. Future milestones will add interactive monthly and weekly scheduling, asset attachments, and approval statuses.',
    metrics: [
      { label: 'Planned Posts', value: '18', note: 'Demo placeholder' },
      { label: 'Ready to Ship', value: '07', note: 'Demo placeholder' },
      { label: 'Needs Review', value: '04', note: 'Demo placeholder' },
    ],
    capabilities: [
      {
        index: '01',
        title: 'Editorial month & week views',
        copy: 'See launches, newsletters, reels, and promos on a single calm timeline.',
      },
      {
        index: '02',
        title: 'Drag-to-reschedule slots',
        copy: 'Shift campaign beats smoothly whenever product timelines or stock levels change.',
      },
      {
        index: '03',
        title: 'Channel-specific previews',
        copy: 'Review caption lengths, hooks, and publishing windows before content goes live.',
      },
    ],
    previewTitle: 'Sample weekly publishing slate',
    previewRows: [
      { col1: 'Mon · Reel', col2: 'Behind the Glaze', col3: 'Approved', col4: 'Instagram' },
      { col1: 'Wed · Email', col2: 'Early Access Drop #4', col3: 'Scheduled', col4: 'Newsletter' },
      { col1: 'Fri · Carousel', col2: 'Holiday Gifting Guide', col3: 'In Review', col4: 'LinkedIn' },
    ],
  },
  'ai-studio': {
    eyebrow: 'AI Studio',
    headline: 'Sharp copy, tuned to your brand.',
    description:
      'Milestone 1 defines the layout foundation only. The interactive prompt workspace, brand voice memory, and copy generation backend will land in a later milestone.',
    metrics: [
      { label: 'Brand Templates', value: '12', note: 'Demo placeholder' },
      { label: 'Saved Angles', value: '24', note: 'Demo placeholder' },
      { label: 'Drafts Approved', value: '09', note: 'Demo placeholder' },
    ],
    capabilities: [
      {
        index: '01',
        title: 'Campaign brief generator',
        copy: 'Turn a single product note into channel-ready hooks, ad copy, and CTA variants.',
      },
      {
        index: '02',
        title: 'Brand voice guardrails',
        copy: 'Preserve a confident, concise tone across social captions, emails, and search ads.',
      },
      {
        index: '03',
        title: 'One-click handoff',
        copy: 'Send approved creative concepts directly to the Content Calendar or Campaigns board.',
      },
    ],
    previewTitle: 'Planned prompt studio presets',
    previewRows: [
      { col1: 'Product Launch Hook', col2: 'Short-form Social', col3: 'Preset', col4: '3 variants' },
      { col1: 'Search Ad Headline Pack', col2: 'Google Search', col3: 'Preset', col4: '10 lines' },
      { col1: 'Win-back Email Sequence', col2: 'Email Flow', col3: 'Preset', col4: '3-part' },
    ],
  },
  leads: {
    eyebrow: 'Leads Pipeline',
    headline: 'Turn attention into conversations.',
    description:
      'Scaffolded as a visual shell for Milestone 1. Lead capture integrations, tagging, qualification stages, and follow-up reminders are slated for future work.',
    metrics: [
      { label: 'Total Demo Leads', value: '324', note: 'Matches dashboard' },
      { label: 'Qualified', value: '118', note: 'Demo placeholder' },
      { label: 'Converted', value: '86', note: 'Matches dashboard' },
    ],
    capabilities: [
      {
        index: '01',
        title: 'Source attribution',
        copy: 'Know immediately which campaign, platform, or creator link drove each inquiry.',
      },
      {
        index: '02',
        title: 'Lightweight pipeline stages',
        copy: 'Move prospects cleanly from New to Qualified, Proposal, and Won without CRM bloat.',
      },
      {
        index: '03',
        title: 'Follow-up notes & cues',
        copy: 'Keep small business owners on top of warm replies with crisp context reminders.',
      },
    ],
    previewTitle: 'Sample lead ledger preview',
    previewRows: [
      { col1: 'Priya Nair', col2: 'Google Search', col3: 'Qualified', col4: 'Wholesale inquiry' },
      { col1: 'Rohan Mehta', col2: 'Email Flow', col3: 'New', col4: 'Early access' },
      { col1: 'Meera Kapoor', col2: 'Instagram Ads', col3: 'Converted', col4: 'Studio order' },
    ],
  },
  budget: {
    eyebrow: 'Budget & Pacing',
    headline: 'Every rupee, accounted for.',
    description:
      'This Milestone 1 preview mirrors the exact brand styling. Editable monthly budgets, invoice uploads, and real-time spend alerts will be wired up later.',
    metrics: [
      { label: 'Planned Budget', value: '₹65,000', note: 'Demo placeholder' },
      { label: 'Actual Spend', value: '₹42,500', note: '65% utilized' },
      { label: 'Remaining', value: '₹22,500', note: 'Demo placeholder' },
    ],
    capabilities: [
      {
        index: '01',
        title: 'Channel allocation guardrails',
        copy: 'Balance paid social, search, creators, and retention against clear monthly targets.',
      },
      {
        index: '02',
        title: 'Pacing & variance signals',
        copy: 'Compare expected burn rate against actual spend before month-end surprises.',
      },
      {
        index: '03',
        title: 'Simple expense log',
        copy: 'Record ad bills, contractor retainers, and software tools in one tidy ledger.',
      },
    ],
    previewTitle: 'Channel allocation snapshot (Demo)',
    previewRows: [
      { col1: 'Paid Social', col2: '₹19,500 spent', col3: '69% used', col4: '₹28,000 plan' },
      { col1: 'Search Ads', col2: '₹13,800 spent', col3: '69% used', col4: '₹20,000 plan' },
      { col1: 'Creator & Content', col2: '₹6,200 spent', col3: '56% used', col4: '₹11,000 plan' },
    ],
  },
  analytics: {
    eyebrow: 'Analytics & Insights',
    headline: 'Signal over noise, always.',
    description:
      'Milestone 1 provides the layout shell only. Deep funnel reporting, cohort breakdowns, and automated channel comparisons will follow in future milestones.',
    metrics: [
      { label: 'Blended CVR', value: '26.5%', note: 'Demo placeholder' },
      { label: 'Cost / Lead', value: '₹131', note: 'Demo placeholder' },
      { label: 'Blended ROAS', value: '3.1×', note: 'Demo placeholder' },
    ],
    capabilities: [
      {
        index: '01',
        title: 'Cross-channel rollups',
        copy: 'Compare Instagram, Google, YouTube, and Email using consistent conversion definitions.',
      },
      {
        index: '02',
        title: 'Editorial monthly digests',
        copy: 'Summarize what worked, what stalled, and what to shift next in plain language.',
      },
      {
        index: '03',
        title: 'Exportable client snapshots',
        copy: 'Generate clean report cards suited for founders, partners, or stakeholders.',
      },
    ],
    previewTitle: 'Planned insight views',
    previewRows: [
      { col1: 'Channel Efficiency', col2: 'Leads vs Spend', col3: 'Planned', col4: 'Milestone 3' },
      { col1: 'Funnel Conversion', col2: 'Click to Won', col3: 'Planned', col4: 'Milestone 3' },
      { col1: 'Campaign Comparison', col2: 'Side-by-side', col3: 'Planned', col4: 'Milestone 3' },
    ],
  },
  settings: {
    eyebrow: 'Workspace Settings',
    headline: 'Configured around your studio.',
    description:
      'This Milestone 1 screen defines the settings architecture. Authentication, real user roles, billing preferences, and external channel connections are not active yet.',
    metrics: [
      { label: 'Workspace Mode', value: 'Demo', note: 'Local shell only' },
      { label: 'Palette Lock', value: '4 Tokens', note: 'Brand calibrated' },
      { label: 'Team Seats', value: '01', note: 'Fictional user' },
    ],
    capabilities: [
      {
        index: '01',
        title: 'Brand identity & tone',
        copy: 'Maintain business details, logo assets, and preferred copy voice in one place.',
      },
      {
        index: '02',
        title: 'Channel integrations',
        copy: 'Connect Meta Ads, Google Ads, analytics tags, and email platforms securely.',
      },
      {
        index: '03',
        title: 'Alerts & permissions',
        copy: 'Control spend threshold notices, approval flows, and collaborator access.',
      },
    ],
    previewTitle: 'Configuration sections',
    previewRows: [
      { col1: 'Workspace Profile', col2: 'Kiln & Craft Co.', col3: 'Demo', col4: 'Alex Mercer' },
      { col1: 'Currency & Region', col2: 'INR (₹) · IST', col3: 'Preview', col4: 'India' },
      { col1: 'Connected Channels', col2: 'None wired yet', col3: 'Pending', col4: 'Milestone 2+' },
    ],
  },
}
