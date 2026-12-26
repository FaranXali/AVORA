import { useState } from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { PERFORMANCE_DATA } from '../../data/demoData'
import { SectionLabel } from '../ui/SectionLabel'

const RANGES = [
  { id: '7d', label: '7D' },
  { id: '30d', label: '30D' },
  { id: '90d', label: '90D' },
]

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null
  const row = payload[0].payload

  return (
    <div className="rounded-xl border border-[#FFF9F5]/10 bg-[#171717] px-4 py-3 text-[#FFF9F5] shadow-[0_12px_28px_rgba(23,23,23,0.22)]">
      <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#FFF9F5]/55">
        {label} · Demo Data
      </p>
      <div className="mt-2 space-y-1.5 text-[12px]">
        <div className="flex items-center justify-between gap-5">
          <span className="flex items-center gap-2 text-[#FFF9F5]/80">
            <span className="h-2 w-2 rounded-full bg-[#FF5738]" />
            Leads
          </span>
          <span className="font-bold tabular-nums">{row.leads}</span>
        </div>
        <div className="flex items-center justify-between gap-5">
          <span className="flex items-center gap-2 text-[#FFF9F5]/80">
            <span className="h-2 w-2 rounded-full bg-[#FFF9F5]" />
            Conversions
          </span>
          <span className="font-bold tabular-nums">{row.conversions}</span>
        </div>
        <div className="flex items-center justify-between gap-5 border-t border-[#FFF9F5]/12 pt-1.5">
          <span className="text-[#FFF9F5]/60">Spend</span>
          <span className="font-bold tabular-nums text-[#F5E9E2]">
            ₹{row.spend.toLocaleString('en-IN')}
          </span>
        </div>
      </div>
    </div>
  )
}

export function PerformanceChart() {
  const [range, setRange] = useState('30d')
  const data = PERFORMANCE_DATA[range]

  const totalLeads = data.reduce((sum, item) => sum + item.leads, 0)
  const totalConversions = data.reduce((sum, item) => sum + item.conversions, 0)

  return (
    <section className="flex flex-col rounded-2xl border border-[#171717]/10 bg-[#FFFFFF] p-5 sm:p-7">
      <div className="flex flex-col gap-4 border-b border-[#171717]/8 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <SectionLabel variant="peach">Campaign Performance</SectionLabel>
          <h2 className="mt-3 text-[22px] sm:text-[25px] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#171717]">
            Leads & conversions trend.
          </h2>
          <p className="mt-1.5 text-[13px] font-medium text-[#171717]/58">
            Fictional pacing curve across active channels ({range.toUpperCase()} window).
          </p>
        </div>

        {/* Minimal timeframe toggle */}
        <div
          className="inline-flex shrink-0 items-center self-start rounded-full border border-[#171717]/10 bg-[#FFF9F5] p-1 sm:self-auto"
          role="group"
          aria-label="Select chart timeframe"
        >
          {RANGES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setRange(item.id)}
              className={`rounded-full px-3.5 py-1.5 text-[11px] font-extrabold tracking-[0.04em] transition-colors duration-200 ${
                range === item.id
                  ? 'bg-[#171717] text-[#FFF9F5]'
                  : 'text-[#171717]/58 hover:text-[#171717]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary legend strip */}
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3 py-5">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5738]" />
          <span className="text-[12px] font-semibold text-[#171717]/65">Leads</span>
          <span className="text-[16px] font-extrabold tracking-[-0.02em] tabular-nums text-[#171717]">
            {totalLeads}
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#171717]" />
          <span className="text-[12px] font-semibold text-[#171717]/65">Conversions</span>
          <span className="text-[16px] font-extrabold tracking-[-0.02em] tabular-nums text-[#171717]">
            {totalConversions}
          </span>
        </div>
        <span className="ml-auto hidden text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/40 sm:inline">
          Demo Series
        </span>
      </div>

      {/* Recharts chart */}
      <div className="h-[260px] w-full sm:h-[285px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="avoraCoralFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FF5738" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#FF5738" stopOpacity={0.01} />
              </linearGradient>
              <linearGradient id="avoraInkFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#171717" stopOpacity={0.12} />
                <stop offset="100%" stopColor="#171717" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              vertical={false}
              stroke="#171717"
              strokeOpacity={0.08}
              strokeDasharray="3 4"
            />
            <XAxis
              dataKey="period"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#171717', fillOpacity: 0.55, fontSize: 12, fontWeight: 600 }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#171717', fillOpacity: 0.45, fontSize: 11, fontWeight: 600 }}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ stroke: '#171717', strokeOpacity: 0.16, strokeWidth: 1 }}
            />
            <Area
              type="monotone"
              dataKey="leads"
              stroke="#FF5738"
              strokeWidth={2.5}
              fill="url(#avoraCoralFill)"
              activeDot={{ r: 5, fill: '#FF5738', stroke: '#FFF9F5', strokeWidth: 2 }}
            />
            <Area
              type="monotone"
              dataKey="conversions"
              stroke="#171717"
              strokeWidth={2}
              strokeDasharray="4 4"
              fill="url(#avoraInkFill)"
              activeDot={{ r: 4.5, fill: '#171717', stroke: '#FFF9F5', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
