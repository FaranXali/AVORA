import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  Archive,
  CalendarDays,
  CheckCircle2,
  Loader2,
  Pause,
  Pencil,
  Play,
  Trash2,
  Users,
  AlertCircle,
} from 'lucide-react'
import { campaignsApi } from '../services/api'
import { useAuth } from '../hooks/useAuth'
import { SectionLabel } from '../components/ui/SectionLabel'
import { StatusBadge } from '../components/ui/StatusBadge'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { CampaignFormModal } from '../components/campaigns/CampaignFormModal'
import {
  formatCurrencyINR,
  formatDateTime,
  formatShortDate,
  getCampaignStatusLabel,
  getPlatformLabel,
  getPostStatusLabel,
  isManagerOrAdmin,
} from '../utils/marketing'

export function CampaignDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const canManage = isManagerOrAdmin(user)

  const [campaign, setCampaign] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  const [editOpen, setEditOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [confirmAction, setConfirmAction] = useState(null) // 'archive' | 'delete'
  const [processing, setProcessing] = useState(false)

  const loadCampaign = useCallback(async () => {
    try {
      setError('')
      const res = await campaignsApi.getById(id)
      setCampaign(res?.data?.campaign || null)
    } catch (err) {
      setError(err?.message || 'Unable to load campaign details.')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    let active = true
    campaignsApi
      .getById(id)
      .then((res) => {
        if (!active) return
        setError('')
        setCampaign(res?.data?.campaign || null)
      })
      .catch((err) => {
        if (!active) return
        setError(err?.message || 'Unable to load campaign details.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  const showToast = (msg) => {
    setFeedback(msg)
    setTimeout(() => setFeedback(''), 3500)
  }

  const handleStatusUpdate = async (status) => {
    try {
      setError('')
      const res = await campaignsApi.updateStatus(id, status)
      setCampaign((prev) => (prev ? { ...prev, ...res.data.campaign } : res.data.campaign))
      showToast(`Status updated to ${getCampaignStatusLabel(status)}.`)
    } catch (err) {
      setError(err?.message || 'Unable to update status.')
    }
  }

  const handleEditSubmit = async (payload) => {
    setSaving(true)
    try {
      await campaignsApi.update(id, payload)
      setEditOpen(false)
      showToast('Campaign updated.')
      await loadCampaign()
    } finally {
      setSaving(false)
    }
  }

  const handleConfirmedAction = async () => {
    setProcessing(true)
    try {
      if (confirmAction === 'delete') {
        await campaignsApi.remove(id)
        navigate('/campaigns', { replace: true })
        return
      }
      if (confirmAction === 'archive') {
        await handleStatusUpdate('ARCHIVED')
      }
      setConfirmAction(null)
    } catch (err) {
      setError(err?.message || 'Action failed.')
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-[#171717]/10 bg-[#FFFFFF] py-20 text-[13px] font-semibold text-[#171717]/60">
        <Loader2 className="h-4 w-4 animate-spin text-[#FF5738]" />
        <span>Loading campaign details...</span>
      </div>
    )
  }

  if (!campaign) {
    return (
      <div className="space-y-4">
        <Link
          to="/campaigns"
          className="inline-flex items-center gap-2 text-[13px] font-bold text-[#171717] hover:text-[#FF5738]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Campaigns
        </Link>
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#FF5738]/40 bg-[#FF5738]/10 p-5 text-[14px] font-semibold text-[#171717]">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#FF5738]" />
          <span>{error || 'Campaign not found.'}</span>
        </div>
      </div>
    )
  }

  const summary = campaign.metrics?.summary || null

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="space-y-5 border-b border-[#171717]/10 pb-7">
        <Link
          to="/campaigns"
          className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.08em] text-[#171717]/55 transition-colors hover:text-[#FF5738]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All campaigns
        </Link>

        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <SectionLabel variant="peach">{getPlatformLabel(campaign.platform)}</SectionLabel>
              <StatusBadge
                status={campaign.status}
                label={getCampaignStatusLabel(campaign.status)}
              />
            </div>
            <h2 className="text-[32px] font-extrabold leading-[1.06] tracking-[-0.035em] text-[#171717] sm:text-[42px]">
              {campaign.name}
            </h2>
            {campaign.description && (
              <p className="mt-2.5 text-[15px] font-medium leading-relaxed text-[#171717]/65">
                {campaign.description}
              </p>
            )}
          </div>

          {canManage && (
            <div className="flex flex-wrap items-center gap-2">
              {campaign.status === 'ACTIVE' && (
                <button
                  type="button"
                  onClick={() => handleStatusUpdate('PAUSED')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#171717]/15 bg-[#FFFFFF] px-4 py-2 text-[12.5px] font-bold text-[#171717] hover:bg-[#F5E9E2]"
                >
                  <Pause className="h-3.5 w-3.5" />
                  Pause
                </button>
              )}
              {['PAUSED', 'DRAFT', 'ARCHIVED'].includes(campaign.status) && (
                <button
                  type="button"
                  onClick={() => handleStatusUpdate('ACTIVE')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FF5738] px-4 py-2 text-[12.5px] font-bold text-[#171717] hover:bg-[#171717] hover:text-[#FFF9F5]"
                >
                  <Play className="h-3.5 w-3.5" />
                  {campaign.status === 'PAUSED' ? 'Resume' : 'Activate'}
                </button>
              )}
              {['ACTIVE', 'PAUSED'].includes(campaign.status) && (
                <button
                  type="button"
                  onClick={() => handleStatusUpdate('COMPLETED')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#171717] px-4 py-2 text-[12.5px] font-bold text-[#FFF9F5] hover:bg-[#FF5738] hover:text-[#171717]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Complete
                </button>
              )}
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#171717]/15 bg-[#FFFFFF] px-4 py-2 text-[12.5px] font-bold text-[#171717] hover:bg-[#F5E9E2]"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              {campaign.status !== 'ARCHIVED' && (
                <button
                  type="button"
                  onClick={() => setConfirmAction('archive')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#171717]/15 bg-[#FFFFFF] px-4 py-2 text-[12.5px] font-bold text-[#171717]/75 hover:bg-[#F5E9E2]"
                >
                  <Archive className="h-3.5 w-3.5" />
                  Archive
                </button>
              )}
              <button
                type="button"
                onClick={() => setConfirmAction('delete')}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#FF5738]/35 bg-[#FF5738]/10 px-4 py-2 text-[12.5px] font-bold text-[#171717] hover:bg-[#FF5738]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          )}
        </div>
      </section>

      {feedback && (
        <div className="rounded-xl bg-[#171717] px-4 py-3 text-[13px] font-semibold text-[#FFF9F5]">
          {feedback}
        </div>
      )}
      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#FF5738]/40 bg-[#FF5738]/10 px-4 py-3 text-[13px] font-semibold text-[#171717]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5738]" />
          <span>{error}</span>
        </div>
      )}

      {/* Key facts */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl bg-[#FF5738] bg-dot-coral p-5 text-[#171717]">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/75">
            Planned Budget
          </p>
          <p className="mt-3 text-[32px] font-bold leading-none tracking-[-0.04em] tabular-nums">
            {formatCurrencyINR(campaign.budgetPlanned)}
          </p>
        </div>
        <div className="rounded-2xl bg-[#171717] bg-dot-ink p-5 text-[#FFF9F5]">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#FFF9F5]/62">
            Content Posts
          </p>
          <p className="mt-3 text-[32px] font-bold leading-none tracking-[-0.04em] tabular-nums">
            {campaign.counts?.contentPosts ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-[#171717]/10 bg-[#F5E9E2] p-5 text-[#171717]">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/62">
              Associated Leads
            </p>
            <Users className="h-4 w-4 text-[#171717]/45" />
          </div>
          <p className="mt-3 text-[32px] font-bold leading-none tracking-[-0.04em] tabular-nums">
            {campaign.counts?.leads ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-[#171717]/12 bg-[#FFFFFF] p-5 text-[#171717]">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/58">
            Schedule Window
          </p>
          <p className="mt-3 text-[15px] font-extrabold text-[#171717]">
            {formatShortDate(campaign.startDate)}
          </p>
          <p className="mt-0.5 text-[12px] font-medium text-[#171717]/55">
            to {formatShortDate(campaign.endDate)}
          </p>
        </div>
      </section>

      {/* Brief details + Performance metrics (only when real metricSnapshots exist) */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="rounded-2xl border border-[#171717]/10 bg-[#FFFFFF] p-6 xl:col-span-5">
          <SectionLabel variant="outline">Campaign Brief</SectionLabel>
          <dl className="mt-4 divide-y divide-[#171717]/8 text-[13.5px]">
            <div className="py-3">
              <dt className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/48">
                Marketing Objective
              </dt>
              <dd className="mt-1 font-semibold text-[#171717]">
                {campaign.objective || '—'}
              </dd>
            </div>
            <div className="py-3">
              <dt className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/48">
                Target Audience
              </dt>
              <dd className="mt-1 font-semibold text-[#171717]">
                {campaign.targetAudience || 'Not specified'}
              </dd>
            </div>
            <div className="py-3">
              <dt className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/48">
                Owner
              </dt>
              <dd className="mt-1 font-semibold text-[#171717]">
                {campaign.owner?.name || '—'}{' '}
                {campaign.owner?.title && (
                  <span className="font-medium text-[#171717]/55">· {campaign.owner.title}</span>
                )}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-[#171717]/10 bg-[#FFFFFF] p-6 xl:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <SectionLabel variant="ink">Performance Metrics</SectionLabel>
            <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/45">
              {summary ? `${campaign.metrics.snapshots.length} snapshot(s)` : 'Awaiting data'}
            </span>
          </div>

          {summary ? (
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {[
                { label: 'Impressions', value: summary.impressions.toLocaleString('en-IN') },
                { label: 'Clicks', value: summary.clicks.toLocaleString('en-IN') },
                { label: 'Leads Captured', value: summary.leadsCount.toLocaleString('en-IN') },
                { label: 'Conversions', value: summary.conversions.toLocaleString('en-IN') },
                { label: 'Recorded Spend', value: formatCurrencyINR(summary.spend) },
                { label: 'Recorded Revenue', value: formatCurrencyINR(summary.revenue) },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-[#171717]/8 bg-[#FFF9F5] p-4"
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#171717]/52">
                    {item.label}
                  </p>
                  <p className="mt-1.5 text-[22px] font-extrabold tracking-[-0.03em] tabular-nums text-[#171717]">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-xl border border-dashed border-[#171717]/16 bg-[#FFF9F5] px-5 py-10 text-center">
              <p className="text-[14px] font-bold text-[#171717]">No performance metrics recorded yet</p>
              <p className="mt-1 text-[12.5px] font-medium text-[#171717]/58">
                Metrics appear automatically once snapshots exist for this campaign. No placeholder numbers are fabricated here.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Associated Content Posts */}
      <section className="rounded-2xl border border-[#171717]/10 bg-[#FFFFFF] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#171717]/10 pb-4">
          <div>
            <SectionLabel variant="coral">Associated Content</SectionLabel>
            <h3 className="mt-2.5 text-[22px] font-extrabold tracking-[-0.03em] text-[#171717]">
              Posts linked to this campaign.
            </h3>
          </div>
          <Link
            to={`/calendar?campaignId=${campaign.id}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#171717] px-4 py-2 text-[12.5px] font-bold text-[#FFF9F5] hover:bg-[#FF5738] hover:text-[#171717]"
          >
            <CalendarDays className="h-3.5 w-3.5" />
            Open in Content Calendar
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {campaign.contentPosts?.length ? (
          <div className="mt-2 divide-y divide-[#171717]/8">
            {campaign.contentPosts.map((post) => (
              <div
                key={post.id}
                className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-extrabold text-[#171717]">{post.title}</p>
                  <p className="mt-0.5 text-[12px] font-medium text-[#171717]/58">
                    {post.format || 'Post'} · {getPlatformLabel(post.channel)} ·{' '}
                    {formatDateTime(post.scheduledFor)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={post.status} label={getPostStatusLabel(post.status)} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-8 text-center text-[13px] font-medium text-[#171717]/55">
            No content posts linked yet. Create one in Content Calendar or AI Studio.
          </p>
        )}
      </section>

      {editOpen && (
        <CampaignFormModal
          open={editOpen}
          onClose={() => setEditOpen(false)}
          onSubmit={handleEditSubmit}
          initialCampaign={campaign}
          loading={saving}
        />
      )}

      <ConfirmDialog
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirmedAction}
        loading={processing}
        title={confirmAction === 'delete' ? 'Delete campaign?' : 'Archive campaign?'}
        message={
          confirmAction === 'delete'
            ? `Permanently delete "${campaign.name}" and its linked content posts? This cannot be undone.`
            : `Archive "${campaign.name}"? It can be reactivated later from this page.`
        }
        confirmLabel={confirmAction === 'delete' ? 'Delete permanently' : 'Archive campaign'}
      />
    </div>
  )
}
