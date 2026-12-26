import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Plus,
  Search,
  Megaphone,
  ArrowUpRight,
  Pause,
  Play,
  CheckCircle2,
  Trash2,
  Pencil,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import { campaignsApi } from '../services/api'
import { useAuth } from '../hooks/useAuth'
import { SectionLabel } from '../components/ui/SectionLabel'
import { StatusBadge } from '../components/ui/StatusBadge'
import { EmptyState } from '../components/ui/EmptyState'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { CampaignFormModal } from '../components/campaigns/CampaignFormModal'
import {
  CAMPAIGN_STATUS_OPTIONS,
  PLATFORM_OPTIONS,
  formatCurrencyINR,
  formatShortDate,
  getCampaignStatusLabel,
  getPlatformLabel,
  isManagerOrAdmin,
} from '../utils/marketing'

export function CampaignsPage() {
  const { user } = useAuth()
  const canManage = isManagerOrAdmin(user)

  const [campaigns, setCampaigns] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  const [search, setSearch] = useState('')
  const [platformFilter, setPlatformFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [sortOption, setSortOption] = useState('createdAt:desc')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingCampaign, setEditingCampaign] = useState(null)
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const loadCampaigns = useCallback(async () => {
    const [sortBy, sortOrder] = sortOption.split(':')
    try {
      setError('')
      const res = await campaignsApi.list({
        search: search.trim(),
        platform: platformFilter,
        status: statusFilter,
        sortBy,
        sortOrder,
      })
      setCampaigns(res?.data?.campaigns || [])
    } catch (err) {
      setError(err?.message || 'Unable to load campaigns from the API.')
    } finally {
      setLoading(false)
    }
  }, [search, platformFilter, statusFilter, sortOption])

  useEffect(() => {
    const timer = setTimeout(() => {
      loadCampaigns()
    }, 180)
    return () => clearTimeout(timer)
  }, [loadCampaigns])

  const showToast = (msg) => {
    setFeedback(msg)
    setTimeout(() => setFeedback(''), 3500)
  }

  const handleSaveCampaign = async (payload) => {
    setSaving(true)
    try {
      if (editingCampaign) {
        await campaignsApi.update(editingCampaign.id, payload)
        showToast('Campaign updated.')
      } else {
        await campaignsApi.create(payload)
        showToast('Campaign created.')
      }
      setModalOpen(false)
      setEditingCampaign(null)
      await loadCampaigns()
    } finally {
      setSaving(false)
    }
  }

  const handleStatusChange = async (campaign, nextStatus) => {
    try {
      setError('')
      await campaignsApi.updateStatus(campaign.id, nextStatus)
      showToast(`"${campaign.name}" moved to ${getCampaignStatusLabel(nextStatus)}.`)
      await loadCampaigns()
    } catch (err) {
      setError(err?.message || 'Could not update campaign status.')
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      setError('')
      await campaignsApi.remove(deleteTarget.id)
      showToast(`"${deleteTarget.name}" deleted.`)
      setDeleteTarget(null)
      await loadCampaigns()
    } catch (err) {
      setError(err?.message || 'Could not delete campaign.')
    } finally {
      setDeleting(false)
    }
  }

  const activeCount = campaigns.filter((c) => c.status === 'ACTIVE').length
  const totalBudget = campaigns.reduce((sum, c) => sum + Number(c.budgetPlanned || 0), 0)

  return (
    <div className="space-y-8">
      {/* Editorial header */}
      <section className="flex flex-col gap-5 border-b border-[#171717]/10 pb-7 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <SectionLabel variant="coral">Campaign Management</SectionLabel>
          <h2 className="mt-3 text-[32px] font-extrabold leading-[1.06] tracking-[-0.035em] text-[#171717] sm:text-[42px]">
            Every launch, cleanly orchestrated.
          </h2>
          <p className="mt-2 max-w-2xl text-[14.5px] font-medium text-[#171717]/65">
            Create, monitor, pause, and refine campaigns connected directly to your AVORA PostgreSQL database.
          </p>
        </div>

        {canManage ? (
          <button
            type="button"
            onClick={() => {
              setEditingCampaign(null)
              setModalOpen(true)
            }}
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-[#171717] px-5 py-3 text-[13px] font-bold text-[#FFF9F5] transition-colors hover:bg-[#FF5738] hover:text-[#171717] lg:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>New campaign</span>
          </button>
        ) : (
          <span className="inline-flex self-start rounded-full border border-[#171717]/12 bg-[#F5E9E2] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/70 lg:self-auto">
            Read-only access
          </span>
        )}
      </section>

      {/* Compact editorial stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-[#FF5738] bg-dot-coral p-5 text-[#171717]">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/75">
            Total Shown
          </p>
          <p className="mt-2 text-[34px] font-bold leading-none tracking-[-0.04em] tabular-nums">
            {campaigns.length}
          </p>
        </div>
        <div className="rounded-2xl bg-[#171717] bg-dot-ink p-5 text-[#FFF9F5]">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#FFF9F5]/62">
            Active Now
          </p>
          <p className="mt-2 text-[34px] font-bold leading-none tracking-[-0.04em] tabular-nums">
            {activeCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#171717]/10 bg-[#F5E9E2] p-5 text-[#171717]">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/62">
            Planned Budget
          </p>
          <p className="mt-2 text-[34px] font-bold leading-none tracking-[-0.04em] tabular-nums">
            {formatCurrencyINR(totalBudget)}
          </p>
        </div>
      </section>

      {/* Notices */}
      {feedback && (
        <div className="rounded-xl border border-[#171717]/12 bg-[#171717] px-4 py-3 text-[13px] font-semibold text-[#FFF9F5]">
          {feedback}
        </div>
      )}
      {error && (
        <div
          className="flex items-start gap-2.5 rounded-xl border border-[#FF5738]/40 bg-[#FF5738]/10 px-4 py-3 text-[13px] font-semibold text-[#171717]"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5738]" />
          <span>{error}</span>
        </div>
      )}

      {/* Search, filter & sort bar */}
      <section className="grid grid-cols-1 gap-3 rounded-2xl border border-[#171717]/10 bg-[#FFFFFF] p-4 sm:grid-cols-2 lg:grid-cols-12">
        <div className="relative lg:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#171717]/40" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by campaign name..."
            className="w-full rounded-xl border border-[#171717]/12 bg-[#FFF9F5] py-2.5 pl-10 pr-4 text-[13.5px] font-medium text-[#171717] placeholder:text-[#171717]/40 focus:border-[#171717] focus:outline-none focus:ring-2 focus:ring-[#FF5738]/25"
          />
        </div>

        <select
          value={platformFilter}
          onChange={(e) => setPlatformFilter(e.target.value)}
          aria-label="Filter by platform"
          className="rounded-xl border border-[#171717]/12 bg-[#FFF9F5] px-3.5 py-2.5 text-[13px] font-semibold text-[#171717] focus:border-[#171717] focus:outline-none lg:col-span-2"
        >
          <option value="">All platforms</option>
          {PLATFORM_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="rounded-xl border border-[#171717]/12 bg-[#FFF9F5] px-3.5 py-2.5 text-[13px] font-semibold text-[#171717] focus:border-[#171717] focus:outline-none lg:col-span-2"
        >
          <option value="">All statuses</option>
          {CAMPAIGN_STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          value={sortOption}
          onChange={(e) => setSortOption(e.target.value)}
          aria-label="Sort campaigns"
          className="rounded-xl border border-[#171717]/12 bg-[#FFF9F5] px-3.5 py-2.5 text-[13px] font-semibold text-[#171717] focus:border-[#171717] focus:outline-none lg:col-span-3"
        >
          <option value="createdAt:desc">Sort: Newest first</option>
          <option value="startDate:asc">Sort: Start date (earliest)</option>
          <option value="startDate:desc">Sort: Start date (latest)</option>
          <option value="budgetPlanned:desc">Sort: Budget (high to low)</option>
          <option value="budgetPlanned:asc">Sort: Budget (low to high)</option>
        </select>
      </section>

      {/* Listing */}
      {loading ? (
        <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-[#171717]/10 bg-[#FFFFFF] py-16 text-[13px] font-semibold text-[#171717]/60">
          <Loader2 className="h-4 w-4 animate-spin text-[#FF5738]" />
          <span>Loading campaigns...</span>
        </div>
      ) : campaigns.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No campaigns found"
          description={
            search || platformFilter || statusFilter
              ? 'Try clearing your search or filters to see more campaigns.'
              : 'Create your first campaign to coordinate content posts, schedules, and budgets.'
          }
          action={
            canManage && !search && !platformFilter && !statusFilter ? (
              <button
                type="button"
                onClick={() => {
                  setEditingCampaign(null)
                  setModalOpen(true)
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#171717] px-5 py-2.5 text-[13px] font-bold text-[#FFF9F5] transition-colors hover:bg-[#FF5738] hover:text-[#171717]"
              >
                <Plus className="h-4 w-4" />
                Create campaign
              </button>
            ) : null
          }
        />
      ) : (
        <section className="rounded-2xl border border-[#171717]/10 bg-[#FFFFFF] p-4 sm:p-6">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#171717]/10 text-[10px] font-bold uppercase tracking-[0.1em] text-[#171717]/48">
                  <th className="py-3 pr-4">Campaign</th>
                  <th className="px-3 py-3">Platform</th>
                  <th className="px-3 py-3">Schedule</th>
                  <th className="px-3 py-3 text-right">Budget</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="py-3 pl-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171717]/8 text-[13px]">
                {campaigns.map((campaign) => (
                  <tr
                    key={campaign.id}
                    className="group transition-colors hover:bg-[#FFF9F5]"
                  >
                    <td className="py-4 pr-4">
                      <Link
                        to={`/campaigns/${campaign.id}`}
                        className="inline-flex items-center gap-1.5 font-extrabold text-[#171717] transition-colors hover:text-[#FF5738]"
                      >
                        <span>{campaign.name}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#171717]/35 group-hover:text-[#FF5738]" />
                      </Link>
                      <p className="mt-0.5 line-clamp-1 max-w-xs text-[12px] font-medium text-[#171717]/55">
                        {campaign.objective}
                      </p>
                    </td>
                    <td className="px-3 py-4 font-semibold text-[#171717]/78">
                      {getPlatformLabel(campaign.platform)}
                    </td>
                    <td className="px-3 py-4 text-[12px] font-medium text-[#171717]/65">
                      <div>{formatShortDate(campaign.startDate)}</div>
                      <div className="text-[#171717]/42">
                        to {formatShortDate(campaign.endDate)}
                      </div>
                    </td>
                    <td className="px-3 py-4 text-right font-bold tabular-nums text-[#171717]">
                      {formatCurrencyINR(campaign.budgetPlanned)}
                    </td>
                    <td className="px-3 py-4">
                      <StatusBadge
                        status={campaign.status}
                        label={getCampaignStatusLabel(campaign.status)}
                      />
                    </td>
                    <td className="py-4 pl-3">
                      <div className="flex items-center justify-end gap-1">
                        {canManage && campaign.status === 'ACTIVE' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(campaign, 'PAUSED')}
                            title="Pause campaign"
                            className="rounded-lg p-2 text-[#171717]/55 transition-colors hover:bg-[#F5E9E2] hover:text-[#171717]"
                          >
                            <Pause className="h-4 w-4" />
                          </button>
                        )}
                        {canManage &&
                          (campaign.status === 'PAUSED' || campaign.status === 'DRAFT') && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(campaign, 'ACTIVE')}
                              title="Activate / resume campaign"
                              className="rounded-lg p-2 text-[#171717]/55 transition-colors hover:bg-[#FF5738] hover:text-[#171717]"
                            >
                              <Play className="h-4 w-4" />
                            </button>
                          )}
                        {canManage &&
                          ['ACTIVE', 'PAUSED'].includes(campaign.status) && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(campaign, 'COMPLETED')}
                              title="Mark completed"
                              className="rounded-lg p-2 text-[#171717]/55 transition-colors hover:bg-[#171717] hover:text-[#FFF9F5]"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </button>
                          )}
                        {canManage && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCampaign(campaign)
                                setModalOpen(true)
                              }}
                              title="Edit campaign"
                              className="rounded-lg p-2 text-[#171717]/55 transition-colors hover:bg-[#F5E9E2] hover:text-[#171717]"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(campaign)}
                              title="Delete campaign"
                              className="rounded-lg p-2 text-[#171717]/45 transition-colors hover:bg-[#FF5738]/15 hover:text-[#FF5738]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {modalOpen && (
        <CampaignFormModal
          key={editingCampaign?.id || 'create'}
          open={modalOpen}
          onClose={() => {
            setModalOpen(false)
            setEditingCampaign(null)
          }}
          onSubmit={handleSaveCampaign}
          initialCampaign={editingCampaign}
          loading={saving}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        loading={deleting}
        title="Delete campaign?"
        message={`This will permanently delete "${deleteTarget?.name || ''}" and its associated content posts. To preserve history instead, consider archiving it from the campaign details page.`}
        confirmLabel="Delete permanently"
      />
    </div>
  )
}
