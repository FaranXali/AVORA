import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { BUDGET_OVERVIEW } from '../../data/demoData'
import { SectionLabel } from '../ui/SectionLabel'

function formatINR(value) {
  return `₹${value.toLocaleString('en-IN')}`
}

export function BudgetOverview() {
  const { planned, spent, remaining, utilizationPct, channels } = BUDGET_OVERVIEW

  return (
    <section className="flex flex-col justify-between rounded-2xl border border-[#171717]/10 bg-[#F5E9E2] p-5 sm:p-7">
      <div>
        <div className="flex items-start justify-between gap-3">
          <SectionLabel variant="ink">Budget Overview</SectionLabel>
          <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/50">
            Dec Demo
          </span>
        </div>

        <h2 className="mt-3 text-[22px] sm:text-[24px] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#171717]">
          {utilizationPct}% of monthly cap used.
        </h2>

        {/* Segmented horizontal progress track */}
        <div className="mt-5">
          <div className="h-3 w-full overflow-hidden rounded-full bg-[#171717]/10">
            <div
              className="h-full rounded-full bg-[#FF5738] transition-all duration-500"
              style={{ width: `${utilizationPct}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.06em] text-[#171717]/52">
            <span>Spent {utilizationPct}%</span>
            <span>Remaining {100 - utilizationPct}%</span>
          </div>
        </div>

        {/* Three exact budget figures */}
        <div className="mt-6 grid grid-cols-1 gap-3 border-y border-[#171717]/10 py-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#171717]/52">
              Planned
            </p>
            <p className="mt-1 text-[18px] font-extrabold tracking-[-0.03em] tabular-nums text-[#171717]">
              {formatINR(planned)}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#171717]/52">
              Actual Spend
            </p>
            <p className="mt-1 text-[18px] font-extrabold tracking-[-0.03em] tabular-nums text-[#FF5738]">
              {formatINR(spent)}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#171717]/52">
              Remaining
            </p>
            <p className="mt-1 text-[18px] font-extrabold tracking-[-0.03em] tabular-nums text-[#171717]">
              {formatINR(remaining)}
            </p>
          </div>
        </div>

        {/* Channel split bars */}
        <div className="mt-5 space-y-3.5">
          {channels.map((ch) => {
            const pct = Math.round((ch.spent / ch.planned) * 100)
            return (
              <div key={ch.name}>
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-bold text-[#171717]">{ch.name}</span>
                  <span className="font-semibold tabular-nums text-[#171717]/65">
                    {formatINR(ch.spent)}{' '}
                    <span className="text-[#171717]/40">/ {formatINR(ch.planned)}</span>
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#171717]/10">
                  <div
                    className="h-full rounded-full bg-[#171717]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <Link
        to="/budget"
        className="mt-6 inline-flex items-center justify-between rounded-xl bg-[#171717] px-4 py-3 text-[13px] font-bold text-[#FFF9F5] transition-colors duration-200 hover:bg-[#FF5738] hover:text-[#171717]"
      >
        <span>Open budget workspace</span>
        <ArrowUpRight className="h-4 w-4" />
      </Link>
    </section>
  )
}
