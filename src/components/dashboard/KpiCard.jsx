import { ArrowUpRight } from 'lucide-react'

const VARIANT_CLASSES = {
  coral: {
    card: 'bg-[#FF5738] text-[#171717] bg-dot-coral border border-[#FF5738]',
    label: 'text-[#171717]/80',
    value: 'text-[#171717]',
    tag: 'bg-[#171717] text-[#FFF9F5]',
    delta: 'text-[#171717] font-bold',
    context: 'text-[#171717]/75',
    divider: 'border-[#171717]/15',
    icon: 'text-[#171717]/70 group-hover:text-[#171717]',
  },
  ink: {
    card: 'bg-[#171717] text-[#FFF9F5] bg-dot-ink border border-[#171717]',
    label: 'text-[#FFF9F5]/65',
    value: 'text-[#FFF9F5]',
    tag: 'bg-[#FF5738] text-[#171717]',
    delta: 'text-[#FF5738] font-bold',
    context: 'text-[#FFF9F5]/60',
    divider: 'border-[#FFF9F5]/12',
    icon: 'text-[#FFF9F5]/55 group-hover:text-[#FF5738]',
  },
  peach: {
    card: 'bg-[#F5E9E2] text-[#171717] border border-[#171717]/10',
    label: 'text-[#171717]/65',
    value: 'text-[#171717]',
    tag: 'bg-[#FFFFFF] text-[#171717] border border-[#171717]/10',
    delta: 'text-[#171717] font-bold',
    context: 'text-[#171717]/60',
    divider: 'border-[#171717]/10',
    icon: 'text-[#171717]/45 group-hover:text-[#FF5738]',
  },
  light: {
    card: 'bg-[#FFFFFF] text-[#171717] border border-[#171717]/12',
    label: 'text-[#171717]/62',
    value: 'text-[#171717]',
    tag: 'bg-[#FF5738] text-[#FFF9F5]',
    delta: 'text-[#FF5738] font-bold',
    context: 'text-[#171717]/58',
    divider: 'border-[#171717]/10',
    icon: 'text-[#171717]/45 group-hover:text-[#FF5738]',
  },
}

export function KpiCard({ metric }) {
  const styles = VARIANT_CLASSES[metric.variant] || VARIANT_CLASSES.light

  return (
    <article
      className={`group relative flex min-h-[188px] flex-col justify-between rounded-2xl p-5 sm:p-6 transition-transform duration-200 hover:-translate-y-0.5 ${styles.card}`}
    >
      {/* Top row: metric label + micro badge */}
      <div className="flex items-start justify-between gap-3">
        <p className={`text-[12px] font-bold uppercase tracking-[0.08em] ${styles.label}`}>
          {metric.label}
        </p>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.1em] leading-none ${styles.tag}`}
        >
          {metric.tag}
        </span>
      </div>

      {/* Main oversized editorial figure */}
      <div className="my-5 flex items-end justify-between gap-2">
        <p
          className={`text-[40px] sm:text-[44px] font-bold leading-none tracking-[-0.045em] tabular-nums ${styles.value}`}
        >
          {metric.value}
        </p>
        <ArrowUpRight
          className={`h-5 w-5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${styles.icon}`}
          strokeWidth={2}
        />
      </div>

      {/* Bottom hairline meta row */}
      <div className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t pt-3 text-[12px] ${styles.divider}`}>
        <span className={styles.delta}>{metric.delta}</span>
        <span className={`truncate font-medium ${styles.context}`}>{metric.context}</span>
      </div>
    </article>
  )
}
