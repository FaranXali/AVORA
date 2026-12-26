import { Megaphone, UserPlus, CheckCircle2, Wallet } from 'lucide-react'
import { RECENT_ACTIVITY } from '../../data/demoData'
import { SectionLabel } from '../ui/SectionLabel'

const ACTIVITY_ICONS = {
  campaign: Megaphone,
  lead: UserPlus,
  content: CheckCircle2,
  budget: Wallet,
}

export function ActivityFeed() {
  return (
    <section className="flex flex-col rounded-2xl border border-[#171717]/10 bg-[#FFFFFF] p-5 sm:p-7">
      <div className="border-b border-[#171717]/10 pb-5">
        <SectionLabel variant="outline">Recent Activity</SectionLabel>
        <h2 className="mt-3 text-[22px] sm:text-[24px] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#171717]">
          Studio pulse.
        </h2>
      </div>

      <ol className="mt-2 divide-y divide-[#171717]/8">
        {RECENT_ACTIVITY.map((entry) => {
          const Icon = ACTIVITY_ICONS[entry.type] || CheckCircle2
          const isHighlight = entry.type === 'campaign'

          return (
            <li key={entry.id} className="flex gap-3.5 py-4 first:pt-4 last:pb-1">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                    isHighlight
                      ? 'bg-[#FF5738] text-[#171717]'
                      : 'bg-[#F5E9E2] text-[#171717]'
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={2} />
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13px] font-extrabold text-[#171717]">
                    {entry.title}
                  </p>
                  <span className="shrink-0 text-[10px] font-bold uppercase tracking-[0.06em] text-[#171717]/40">
                    {entry.index}
                  </span>
                </div>
                <p className="mt-1 text-[12.5px] leading-[1.5] text-[#171717]/65">
                  {entry.description}
                </p>
                <p className="mt-1.5 text-[11px] font-semibold text-[#171717]/42">
                  {entry.time}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
