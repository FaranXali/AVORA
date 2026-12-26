import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { RECENT_CAMPAIGNS } from '../../data/demoData'
import { SectionLabel } from '../ui/SectionLabel'

const STATUS_STYLES = {
  Active: 'bg-[#FF5738] text-[#171717]',
  Completed: 'bg-[#171717] text-[#FFF9F5]',
  Scheduled: 'bg-[#F5E9E2] text-[#171717] border border-[#171717]/12',
}

export function RecentCampaignsTable() {
  return (
    <section className="rounded-2xl border border-[#171717]/10 bg-[#FFFFFF] p-5 sm:p-7">
      <div className="flex flex-col gap-3 border-b border-[#171717]/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <SectionLabel variant="coral">Recent Campaigns</SectionLabel>
          <h2 className="mt-3 text-[22px] sm:text-[24px] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#171717]">
            Campaigns moving right now.
          </h2>
        </div>
        <Link
          to="/campaigns"
          className="inline-flex items-center gap-1.5 self-start text-[13px] font-bold text-[#171717] underline-offset-4 transition-colors hover:text-[#FF5738] hover:underline sm:self-auto"
        >
          View all campaigns
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Editorial horizontal-rule table inspired by the reference design */}
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[580px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#171717]/10 text-[10px] font-bold uppercase tracking-[0.1em] text-[#171717]/48">
              <th className="py-3.5 pr-4">Campaign Name</th>
              <th className="py-3.5 px-4">Platform</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right">Budget</th>
              <th className="py-3.5 pl-4 text-right">Performance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#171717]/8 text-[13px]">
            {RECENT_CAMPAIGNS.map((campaign) => (
              <tr
                key={campaign.id}
                className="group transition-colors duration-150 hover:bg-[#FFF9F5]"
              >
                <td className="py-4 pr-4">
                  <div className="flex items-center gap-2.5">
                    <span className="font-bold text-[#171717] transition-colors group-hover:text-[#FF5738]">
                      {campaign.name}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] font-medium text-[#171717]/48">
                    {campaign.leads} demo leads
                  </p>
                </td>
                <td className="py-4 px-4 font-semibold text-[#171717]/72">
                  {campaign.platform}
                </td>
                <td className="py-4 px-4">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] leading-none ${
                      STATUS_STYLES[campaign.status] || STATUS_STYLES.Scheduled
                    }`}
                  >
                    {campaign.status}
                  </span>
                </td>
                <td className="py-4 px-4 text-right font-bold tabular-nums text-[#171717]">
                  {campaign.budget}
                </td>
                <td className="py-4 pl-4 text-right">
                  <span className="inline-flex items-center justify-end gap-1.5 font-bold tabular-nums text-[#171717]">
                    {campaign.performance}
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#171717]/35 transition-colors group-hover:text-[#FF5738]" />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-[11px] font-medium text-[#171717]/45">
        Fictional sample campaigns shown for Milestone 1 layout validation.
      </p>
    </section>
  )
}
