const STATUS_TONE_MAP = {
  // Campaigns
  ACTIVE: 'bg-[#FF5738] text-[#171717]',
  COMPLETED: 'bg-[#171717] text-[#FFF9F5]',
  PAUSED: 'bg-[#F5E9E2] text-[#171717] border border-[#171717]/15',
  DRAFT: 'bg-[#171717]/8 text-[#171717]/75',
  SCHEDULED: 'bg-[#F5E9E2] text-[#171717] border border-[#171717]/12',
  ARCHIVED: 'bg-[#171717]/10 text-[#171717]/55 line-through decoration-[#171717]/30',
  // Posts / Approvals
  PENDING_APPROVAL: 'bg-[#FF5738]/15 text-[#171717] border border-[#FF5738]/40',
  APPROVED: 'bg-[#171717] text-[#FFF9F5]',
  CHANGES_REQUESTED: 'bg-[#FF5738]/12 text-[#171717] border border-[#FF5738]/45',
  REJECTED: 'bg-[#FF5738]/12 text-[#171717] border border-[#FF5738]/45',
  PENDING: 'bg-[#F5E9E2] text-[#171717]',
  PUBLISHED: 'bg-[#FF5738] text-[#171717]',
}

export function StatusBadge({ status, label, className = '' }) {
  const tone = STATUS_TONE_MAP[status] || 'bg-[#F5E9E2] text-[#171717]'

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.07em] leading-none whitespace-nowrap ${tone} ${className}`}
    >
      {label || status}
    </span>
  )
}
