export const PLATFORM_OPTIONS = [
  { value: 'INSTAGRAM', label: 'Instagram' },
  { value: 'FACEBOOK', label: 'Facebook' },
  { value: 'LINKEDIN', label: 'LinkedIn' },
  { value: 'YOUTUBE', label: 'YouTube' },
  { value: 'GOOGLE_ADS', label: 'Google Ads' },
  { value: 'EMAIL', label: 'Email' },
  { value: 'BLOG', label: 'Blog' },
  { value: 'OTHER', label: 'Other' },
]

export const CAMPAIGN_STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'PAUSED', label: 'Paused' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'SCHEDULED', label: 'Scheduled' },
  { value: 'ARCHIVED', label: 'Archived' },
]

export const POST_STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'PENDING_APPROVAL', label: 'Pending Review' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'CHANGES_REQUESTED', label: 'Rejected' },
  { value: 'SCHEDULED', label: 'Scheduled' },
  { value: 'PUBLISHED', label: 'Published (Simulated)' },
]

export const CONTENT_TYPE_OPTIONS = ['Image', 'Video', 'Reel', 'Story', 'Text']

export const AI_TONE_OPTIONS = [
  'Professional',
  'Friendly',
  'Creative',
  'Persuasive',
  'Humorous',
  'Minimal',
]

export function getPlatformLabel(value) {
  return PLATFORM_OPTIONS.find((opt) => opt.value === value)?.label || value || 'Other'
}

export function getCampaignStatusLabel(value) {
  return CAMPAIGN_STATUS_OPTIONS.find((opt) => opt.value === value)?.label || value || 'Draft'
}

export function getPostStatusLabel(value) {
  return POST_STATUS_OPTIONS.find((opt) => opt.value === value)?.label || value || 'Draft'
}

export function formatCurrencyINR(amount) {
  const num = Number(amount)
  if (!Number.isFinite(num)) return '₹0'
  return `₹${num.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
}

export function formatShortDate(dateValue) {
  if (!dateValue) return '—'
  const d = new Date(dateValue)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatDateTime(dateValue) {
  if (!dateValue) return 'Unscheduled'
  const d = new Date(dateValue)
  if (Number.isNaN(d.getTime())) return 'Unscheduled'
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function toDateInputValue(dateValue) {
  if (!dateValue) return ''
  const d = new Date(dateValue)
  if (Number.isNaN(d.getTime())) return ''
  return d.toISOString().slice(0, 10)
}

export function toDateTimeInputValue(dateValue) {
  if (!dateValue) return ''
  const d = new Date(dateValue)
  if (Number.isNaN(d.getTime())) return ''
  const offset = d.getTimezoneOffset() * 60000
  return new Date(d.getTime() - offset).toISOString().slice(0, 16)
}

export function isManagerOrAdmin(user) {
  return user?.role === 'ADMIN' || user?.role === 'MARKETING_MANAGER'
}

export function isAdminReviewer(user) {
  return user?.role === 'ADMIN'
}
