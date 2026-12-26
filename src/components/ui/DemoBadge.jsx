export function DemoBadge({ label = 'Demo Data', subtle = false }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] leading-none ${
        subtle
          ? 'border border-[#171717]/12 bg-[#F5E9E2]/70 text-[#171717]/70'
          : 'border border-[#FF5738]/30 bg-[#FF5738]/10 text-[#171717]'
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[#FF5738]" />
      {label}
    </span>
  )
}
