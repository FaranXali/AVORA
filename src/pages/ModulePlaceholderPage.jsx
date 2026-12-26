import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { MODULE_PREVIEWS } from '../data/demoData'
import { SectionLabel } from '../components/ui/SectionLabel'
import { DemoBadge } from '../components/ui/DemoBadge'

export function ModulePlaceholderPage({ moduleKey }) {
  const content = MODULE_PREVIEWS[moduleKey]

  if (!content) return null

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Editorial module hero */}
      <section className="flex flex-col gap-6 border-b border-[#171717]/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className="mb-4 flex flex-wrap items-center gap-2.5">
            <SectionLabel variant="coral">{content.eyebrow}</SectionLabel>
            <DemoBadge label="Milestone 1 Preview" subtle />
          </div>

          <h2 className="text-[32px] font-extrabold leading-[1.06] tracking-[-0.035em] text-[#171717] sm:text-[44px]">
            {content.headline}
          </h2>

          <p className="mt-3 text-[15px] font-medium leading-relaxed text-[#171717]/65 sm:text-[16px]">
            {content.description}
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-2 self-start rounded-full border border-[#171717]/15 bg-[#FFFFFF] px-5 py-3 text-[13px] font-bold text-[#171717] transition-colors duration-200 hover:bg-[#171717] hover:text-[#FFF9F5] lg:self-auto"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </Link>
      </section>

      {/* Three editorial summary strips */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {content.metrics.map((metric, idx) => {
          const cardTheme =
            idx === 0
              ? 'bg-[#FF5738] text-[#171717] bg-dot-coral'
              : idx === 1
                ? 'bg-[#171717] text-[#FFF9F5] bg-dot-ink'
                : 'bg-[#F5E9E2] text-[#171717] border border-[#171717]/10'

          const labelTone =
            idx === 1 ? 'text-[#FFF9F5]/62' : 'text-[#171717]/68'
          const noteTone =
            idx === 1 ? 'text-[#FFF9F5]/52' : 'text-[#171717]/58'

          return (
            <div
              key={metric.label}
              className={`rounded-2xl p-6 transition-transform duration-200 hover:-translate-y-0.5 ${cardTheme}`}
            >
              <p className={`text-[11px] font-bold uppercase tracking-[0.09em] ${labelTone}`}>
                {metric.label}
              </p>
              <p className="mt-4 text-[38px] font-bold leading-none tracking-[-0.04em] tabular-nums">
                {metric.value}
              </p>
              <p className={`mt-3 text-[12px] font-semibold ${noteTone}`}>
                {metric.note}
              </p>
            </div>
          )
        })}
      </section>

      {/* Asymmetric planned scope + sample layout preview */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Planned capabilities */}
        <div className="rounded-2xl border border-[#171717]/10 bg-[#FFFFFF] p-6 sm:p-7 xl:col-span-5">
          <SectionLabel variant="peach">Planned Scope</SectionLabel>
          <h3 className="mt-3 text-[22px] font-extrabold tracking-[-0.03em] text-[#171717]">
            What lands here next.
          </h3>

          <div className="mt-5 divide-y divide-[#171717]/8">
            {content.capabilities.map((cap) => (
              <div key={cap.index} className="py-4 first:pt-2 last:pb-1">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F5E9E2] text-[11px] font-extrabold text-[#171717]">
                    {cap.index}
                  </span>
                  <h4 className="text-[15px] font-extrabold tracking-[-0.015em] text-[#171717]">
                    {cap.title}
                  </h4>
                </div>
                <p className="mt-2 pl-10 text-[13px] leading-[1.55] text-[#171717]/65">
                  {cap.copy}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Sample table / wireframe preview */}
        <div className="rounded-2xl border border-[#171717]/10 bg-[#FFFFFF] p-6 sm:p-7 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#171717]/10 pb-5">
            <div>
              <SectionLabel variant="ink">Layout Preview</SectionLabel>
              <h3 className="mt-3 text-[22px] font-extrabold tracking-[-0.03em] text-[#171717]">
                {content.previewTitle}
              </h3>
            </div>
            <span className="rounded-full border border-[#171717]/12 bg-[#FFF9F5] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#171717]/55">
              Static Preview
            </span>
          </div>

          <div className="mt-3 overflow-x-auto">
            <div className="min-w-[460px] divide-y divide-[#171717]/8">
              {content.previewRows.map((row) => (
                <div
                  key={row.col1}
                  className="group grid grid-cols-12 items-center gap-3 py-4 text-[13px] transition-colors hover:bg-[#FFF9F5]"
                >
                  <span className="col-span-5 font-bold text-[#171717] group-hover:text-[#FF5738]">
                    {row.col1}
                  </span>
                  <span className="col-span-3 font-medium text-[#171717]/65">
                    {row.col2}
                  </span>
                  <span className="col-span-2">
                    <span className="inline-flex rounded-full bg-[#F5E9E2] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.06em] text-[#171717]">
                      {row.col3}
                    </span>
                  </span>
                  <span className="col-span-2 flex items-center justify-end gap-1 font-bold tabular-nums text-[#171717]">
                    {row.col4}
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#171717]/35 group-hover:text-[#FF5738]" />
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-dashed border-[#171717]/18 bg-[#FFF9F5] p-4">
            <p className="text-[12px] font-semibold leading-relaxed text-[#171717]/65">
              Interactive forms, filters, and persistent data storage are intentionally deferred beyond Milestone 1. This route is wired into the application shell and ready for feature implementation.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
