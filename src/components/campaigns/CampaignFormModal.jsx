import { useState } from 'react'
import { Loader2, AlertCircle } from 'lucide-react'
import { Modal } from '../ui/Modal'
import {
  CAMPAIGN_STATUS_OPTIONS,
  PLATFORM_OPTIONS,
  toDateInputValue,
} from '../../utils/marketing'

const CREATE_STATUSES = CAMPAIGN_STATUS_OPTIONS.filter((opt) =>
  ['DRAFT', 'ACTIVE', 'PAUSED', 'COMPLETED'].includes(opt.value)
)

const FORM_PLATFORMS = PLATFORM_OPTIONS.filter((opt) =>
  ['INSTAGRAM', 'FACEBOOK', 'LINKEDIN', 'YOUTUBE', 'GOOGLE_ADS', 'OTHER'].includes(opt.value)
)

export function CampaignFormModal({ open, onClose, onSubmit, initialCampaign = null, loading = false }) {
  const isEditing = Boolean(initialCampaign)

  const [name, setName] = useState(initialCampaign?.name || '')
  const [description, setDescription] = useState(initialCampaign?.description || '')
  const [objective, setObjective] = useState(initialCampaign?.objective || '')
  const [targetAudience, setTargetAudience] = useState(initialCampaign?.targetAudience || '')
  const [platform, setPlatform] = useState(initialCampaign?.platform || 'INSTAGRAM')
  const [status, setStatus] = useState(initialCampaign?.status || 'DRAFT')
  const [startDate, setStartDate] = useState(toDateInputValue(initialCampaign?.startDate))
  const [endDate, setEndDate] = useState(toDateInputValue(initialCampaign?.endDate))
  const [budgetPlanned, setBudgetPlanned] = useState(
    initialCampaign?.budgetPlanned !== undefined ? String(initialCampaign.budgetPlanned) : ''
  )
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const numericBudget = Number(budgetPlanned)
    if (!name.trim() || name.trim().length < 2) {
      setError('Campaign name must be at least 2 characters.')
      return
    }
    if (!objective.trim() || objective.trim().length < 2) {
      setError('Please enter a marketing objective.')
      return
    }
    if (budgetPlanned === '' || !Number.isFinite(numericBudget)) {
      setError('Please enter a valid planned budget.')
      return
    }
    if (numericBudget < 0) {
      setError('Planned budget cannot be negative.')
      return
    }
    if (startDate && endDate && endDate < startDate) {
      setError('End date cannot precede start date.')
      return
    }

    const payload = {
      name: name.trim(),
      description: description.trim() || null,
      objective: objective.trim(),
      targetAudience: targetAudience.trim() || null,
      platform,
      budgetPlanned: numericBudget,
      startDate: startDate || null,
      endDate: endDate || null,
      ...(!isEditing ? { status } : {}),
    }

    try {
      await onSubmit(payload)
    } catch (err) {
      setError(err?.message || 'Unable to save campaign.')
    }
  }

  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onClose}
      title={isEditing ? 'Edit campaign' : 'Create new campaign'}
      subtitle={
        isEditing
          ? 'Update campaign details, schedule, or planned budget.'
          : 'Define your launch objective, audience, platform, and budget.'
      }
      size="lg"
    >
      {error && (
        <div
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#FF5738]/40 bg-[#FF5738]/10 px-4 py-3 text-[13px] font-semibold text-[#171717]"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5738]" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="camp-name"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
            >
              Campaign name *
            </label>
            <input
              id="camp-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Summer Linen Drop"
              className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-4 py-2.5 text-[14px] font-medium text-[#171717] placeholder:text-[#171717]/35 focus:border-[#171717] focus:outline-none focus:ring-2 focus:ring-[#FF5738]/30"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="camp-desc"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
            >
              Description
            </label>
            <textarea
              id="camp-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief overview of creative angle and rollout."
              className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-4 py-2.5 text-[14px] font-medium text-[#171717] placeholder:text-[#171717]/35 focus:border-[#171717] focus:outline-none focus:ring-2 focus:ring-[#FF5738]/30"
            />
          </div>

          <div>
            <label
              htmlFor="camp-objective"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
            >
              Marketing objective *
            </label>
            <input
              id="camp-objective"
              type="text"
              required
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              placeholder="e.g. Drive 150 waitlist signups"
              className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-4 py-2.5 text-[14px] font-medium text-[#171717] placeholder:text-[#171717]/35 focus:border-[#171717] focus:outline-none focus:ring-2 focus:ring-[#FF5738]/30"
            />
          </div>

          <div>
            <label
              htmlFor="camp-audience"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
            >
              Target audience
            </label>
            <input
              id="camp-audience"
              type="text"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              placeholder="e.g. Urban commuters aged 22–34"
              className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-4 py-2.5 text-[14px] font-medium text-[#171717] placeholder:text-[#171717]/35 focus:border-[#171717] focus:outline-none focus:ring-2 focus:ring-[#FF5738]/30"
            />
          </div>

          <div>
            <label
              htmlFor="camp-platform"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
            >
              Platform *
            </label>
            <select
              id="camp-platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-3.5 py-2.5 text-[14px] font-semibold text-[#171717] focus:border-[#171717] focus:outline-none focus:ring-2 focus:ring-[#FF5738]/30"
            >
              {FORM_PLATFORMS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
              {isEditing && !FORM_PLATFORMS.some((opt) => opt.value === platform) && (
                <option value={platform}>{platform}</option>
              )}
            </select>
          </div>

          <div>
            <label
              htmlFor="camp-budget"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
            >
              Planned budget (₹) *
            </label>
            <input
              id="camp-budget"
              type="number"
              min="0"
              step="0.01"
              required
              value={budgetPlanned}
              onChange={(e) => setBudgetPlanned(e.target.value)}
              placeholder="25000"
              className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-4 py-2.5 text-[14px] font-semibold tabular-nums text-[#171717] placeholder:text-[#171717]/35 focus:border-[#171717] focus:outline-none focus:ring-2 focus:ring-[#FF5738]/30"
            />
          </div>

          <div>
            <label
              htmlFor="camp-start"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
            >
              Start date
            </label>
            <input
              id="camp-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-4 py-2.5 text-[14px] font-medium text-[#171717] focus:border-[#171717] focus:outline-none focus:ring-2 focus:ring-[#FF5738]/30"
            />
          </div>

          <div>
            <label
              htmlFor="camp-end"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
            >
              End date
            </label>
            <input
              id="camp-end"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-4 py-2.5 text-[14px] font-medium text-[#171717] focus:border-[#171717] focus:outline-none focus:ring-2 focus:ring-[#FF5738]/30"
            />
          </div>

          {!isEditing && (
            <div className="sm:col-span-2">
              <label
                htmlFor="camp-status"
                className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
              >
                Initial status
              </label>
              <select
                id="camp-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-3.5 py-2.5 text-[14px] font-semibold text-[#171717] focus:border-[#171717] focus:outline-none focus:ring-2 focus:ring-[#FF5738]/30"
              >
                {CREATE_STATUSES.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-[#171717]/8 pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-xl border border-[#171717]/15 bg-[#FFFFFF] px-4 py-2.5 text-[13px] font-bold text-[#171717] transition-colors hover:bg-[#F5E9E2] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#171717] px-5 py-2.5 text-[13px] font-bold text-[#FFF9F5] transition-colors hover:bg-[#FF5738] hover:text-[#171717] disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{isEditing ? 'Save changes' : 'Create campaign'}</span>
          </button>
        </div>
      </form>
    </Modal>
  )
}
