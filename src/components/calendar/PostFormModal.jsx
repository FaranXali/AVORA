import { useState } from 'react'
import { Loader2, AlertCircle } from 'lucide-react'
import { Modal } from '../ui/Modal'
import {
  CONTENT_TYPE_OPTIONS,
  PLATFORM_OPTIONS,
  toDateTimeInputValue,
} from '../../utils/marketing'

export function PostFormModal({
  open,
  onClose,
  onSubmit,
  campaigns = [],
  initialPost = null,
  defaultDate = '',
  loading = false,
}) {
  const isEditing = Boolean(initialPost?.id)

  const [title, setTitle] = useState(initialPost?.title || '')
  const [caption, setCaption] = useState(initialPost?.caption || '')
  const [channel, setChannel] = useState(initialPost?.channel || 'INSTAGRAM')
  const [format, setFormat] = useState(initialPost?.format || 'Image')
  const [campaignId, setCampaignId] = useState(
    initialPost?.campaignId || campaigns[0]?.id || ''
  )
  const [scheduledFor, setScheduledFor] = useState(
    initialPost?.scheduledFor
      ? toDateTimeInputValue(initialPost.scheduledFor)
      : defaultDate
        ? `${defaultDate}T10:00`
        : ''
  )
  const [assetUrl, setAssetUrl] = useState(initialPost?.assetUrl || '')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!title.trim() || title.trim().length < 2) {
      setError('Post title must be at least 2 characters.')
      return
    }
    if (!campaignId) {
      setError('Please select an associated campaign.')
      return
    }

    const payload = {
      title: title.trim(),
      caption: caption.trim() || null,
      channel,
      format,
      campaignId,
      scheduledFor: scheduledFor ? new Date(scheduledFor).toISOString() : null,
      assetUrl: assetUrl.trim() || null,
    }

    try {
      await onSubmit(payload)
    } catch (err) {
      setError(err?.message || 'Unable to save post.')
    }
  }

  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onClose}
      title={isEditing ? 'Edit content post' : 'Create content post'}
      subtitle="Posts begin as drafts and follow the approval workflow before scheduling."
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

      {campaigns.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#171717]/18 bg-[#FFF9F5] p-5 text-center text-[13px] font-semibold text-[#171717]/65">
          Create a campaign first before adding content posts to the calendar.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="post-title"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
            >
              Post title *
            </label>
            <input
              id="post-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Behind the Glaze Reel"
              className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-4 py-2.5 text-[14px] font-medium text-[#171717] placeholder:text-[#171717]/35 focus:border-[#171717] focus:outline-none focus:ring-2 focus:ring-[#FF5738]/30"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="post-campaign"
                className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
              >
                Associated campaign *
              </label>
              <select
                id="post-campaign"
                required
                value={campaignId}
                onChange={(e) => setCampaignId(e.target.value)}
                className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-3.5 py-2.5 text-[14px] font-semibold text-[#171717] focus:border-[#171717] focus:outline-none"
              >
                <option value="">Select campaign...</option>
                {campaigns.map((camp) => (
                  <option key={camp.id} value={camp.id}>
                    {camp.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="post-channel"
                className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
              >
                Platform *
              </label>
              <select
                id="post-channel"
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-3.5 py-2.5 text-[14px] font-semibold text-[#171717] focus:border-[#171717] focus:outline-none"
              >
                {PLATFORM_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="post-format"
                className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
              >
                Content type
              </label>
              <select
                id="post-format"
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-3.5 py-2.5 text-[14px] font-semibold text-[#171717] focus:border-[#171717] focus:outline-none"
              >
                {CONTENT_TYPE_OPTIONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="post-date"
                className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
              >
                Scheduled date &amp; time
              </label>
              <input
                id="post-date"
                type="datetime-local"
                value={scheduledFor}
                onChange={(e) => setScheduledFor(e.target.value)}
                className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-3.5 py-2.5 text-[13.5px] font-medium text-[#171717] focus:border-[#171717] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="post-caption"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
            >
              Caption
            </label>
            <textarea
              id="post-caption"
              rows={4}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write your caption, hook, CTA, and hashtags..."
              className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-4 py-2.5 text-[14px] font-medium leading-relaxed text-[#171717] placeholder:text-[#171717]/35 focus:border-[#171717] focus:outline-none focus:ring-2 focus:ring-[#FF5738]/30"
            />
          </div>

          <div>
            <label
              htmlFor="post-asset"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
            >
              Asset URL <span className="font-medium normal-case text-[#171717]/42">(optional)</span>
            </label>
            <input
              id="post-asset"
              type="url"
              value={assetUrl}
              onChange={(e) => setAssetUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-4 py-2.5 text-[13.5px] font-medium text-[#171717] placeholder:text-[#171717]/35 focus:border-[#171717] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[#171717]/8 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-[#171717]/15 bg-[#FFFFFF] px-4 py-2.5 text-[13px] font-bold text-[#171717] hover:bg-[#F5E9E2]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-[#171717] px-5 py-2.5 text-[13px] font-bold text-[#FFF9F5] transition-colors hover:bg-[#FF5738] hover:text-[#171717] disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{isEditing ? 'Save changes' : 'Create draft post'}</span>
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}
