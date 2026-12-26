import { Link } from 'react-router-dom'
import { ArrowUpRight, Sparkles } from 'lucide-react'
import { DASHBOARD_KPIS } from '../data/demoData'
import { useAuth } from '../hooks/useAuth'
import { KpiCard } from '../components/dashboard/KpiCard'
import { PerformanceChart } from '../components/dashboard/PerformanceChart'
import { BudgetOverview } from '../components/dashboard/BudgetOverview'
import { RecentCampaignsTable } from '../components/dashboard/RecentCampaignsTable'
import { ActivityFeed } from '../components/dashboard/ActivityFeed'
import { DemoBadge } from '../components/ui/DemoBadge'

export function DashboardPage() {
  const { user } = useAuth()
  const firstName = user?.name?.split(/\s+/)[0] || 'Alex'

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Editorial welcome hero */}
      <section className="flex flex-col gap-6 border-b border-[#171717]/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className="mb-4 flex flex-wrap items-center gap-2.5">
            <DemoBadge label="Fictional Demo Data · Dashboard Prototype" />
            <span className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#171717]/45">
              Urban Threads · Monthly Pulse
            </span>
          </div>

          <h2 className="text-[36px] font-extrabold leading-[1.03] tracking-[-0.04em] text-[#171717] sm:text-[48px] lg:text-[56px]">
            Good morning, {firstName}
            <span className="text-[#FF5738]">.</span>
          </h2>

          <p className="mt-3 text-[15px] font-medium leading-relaxed text-[#171717]/65 sm:text-[17px]">
            Here&apos;s what&apos;s happening with your marketing today.
          </p>
        </div>

        {/* Clean editorial CTA cluster */}
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/ai-studio"
            className="inline-flex items-center gap-2 rounded-full border border-[#171717]/15 bg-[#FFFFFF] px-5 py-3 text-[13px] font-bold text-[#171717] transition-colors duration-200 hover:bg-[#F5E9E2]"
          >
            <Sparkles className="h-4 w-4 text-[#FF5738]" />
            <span>Preview AI Studio</span>
          </Link>
          <Link
            to="/campaigns"
            className="inline-flex items-center gap-2 rounded-full bg-[#171717] px-5 py-3 text-[13px] font-bold text-[#FFF9F5] transition-colors duration-200 hover:bg-[#FF5738] hover:text-[#171717]"
          >
            <span>Explore Campaigns</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Four distinct KPI cards */}
      <section aria-label="Key metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {DASHBOARD_KPIS.map((metric) => (
            <KpiCard key={metric.id} metric={metric} />
          ))}
        </div>
      </section>

      {/* Asymmetric middle band: Performance Chart (8) + Budget Overview (4) */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <PerformanceChart />
        </div>
        <div className="xl:col-span-4">
          <BudgetOverview />
        </div>
      </section>

      {/* Asymmetric lower band: Recent Campaigns (7) + Activity Feed (5) */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <RecentCampaignsTable />
        </div>
        <div className="xl:col-span-5">
          <ActivityFeed />
        </div>
      </section>
    </div>
  )
}
