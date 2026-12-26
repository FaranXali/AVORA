import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarCheck,
  CheckCircle2,
  Loader2,
  Pencil,
  Send,
  Trash2,
  XCircle,
  AlertCircle,
  ShieldAlert,
  Sparkles,
} from 'lucide-react'
import { Modal } from '../ui/Modal'
import { StatusBadge } from '../ui/StatusBadge'
import {
  formatDateTime,
  getPlatformLabel,
  getPostStatusLabel,
  isAdminReviewer,
  isManagerOrAdmin,
} from '../../utils/marketing'

const WORKFLOW_STEPS = [
  { key: 'DRAFT', label: 'Draft' },
  { key: 'PENDING_APPROVAL', label: 'Pending Review' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'SCHEDULED', label: 'Scheduled' },
  { key: 'PUBLISHED', label: 'Published (Sim.)' },
]

export function PostDetailModal({
  open,
  onClose,
  post,
  user,
  onEdit,
  onDeleteRequest,
  onSubmitReview,
  onApprove,
  onReject,
  onSchedule,
  onPublishSimulated,
}) {
  const [reviewComment, setReviewComment] = useState('')
  const [actionLoading, setActionLoading] = useState('')
  const [error, setError] = useState('')

  if (!post) return null

  const canManage = isManagerOrAdmin(user)
  const canReview = isAdminReviewer(user)

  const runAction = async (key, fn) => {
    setError('')
    setActionLoading(key)
    try {
      await fn()
      setReviewComment('')
    } catch (err) {
      setError(err?.message || 'Action could not be completed.')
    } finally {
      setActionLoading('')
    }
  }

  const activeIdx =
    post.status === 'CHANGES_REQUESTED'
      ? 1
      : WORKFLOW_STEPS.findIndex((s) => s.key === post.status)

  return (
    <Modal
      open={open}
      onClose={actionLoading ? undefined : onClose}
      title={post.title}
      subtitle={`${getPlatformLabel(post.channel)} · ${post.format || 'Post'} · ${formatDateTime(post.scheduledFor)}`}
      size="xl"
    >
      <div className="space-y-6">
        {/* Status & Workflow Track */}
        <div className="rounded-xl border border-[#171717]/10 bg-[#FFF9F5] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <StatusBadge status={post.status} label={getPostStatusLabel(post.status)} />
              {post.campaign && (
                <Link
                  to={`/campaigns/${post.campaign.id}`}
                  className="text-[12px] font-bold text-[#171717]/65 underline-offset-2 hover:text-[#FF5738] hover:underline"
                >
                  Campaign: {post.campaign.name}
                </Link>
              )}
            </div>
            {post.status === 'PUBLISHED' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#171717] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.07em] text-[#FFF9F5]">
                Simulated publish · no external post sent
              </span>
            )}
          </div>

          <div className="mt-4 grid grid-cols-5 gap-1.5">
            {WORKFLOW_STEPS.map((step, idx) => {
              const reached = idx <= activeIdx
              const rejectedHere = post.status === 'CHANGES_REQUESTED' && idx === 1
              return (
                <div key={step.key} className="space-y-1.5">
                  <div
                    className={`h-1.5 rounded-full ${
                      rejectedHere
                        ? 'bg-[#FF5738]'
                        : reached
                          ? 'bg-[#171717]'
                          : 'bg-[#171717]/12'
                    }`}
                  />
                  <p
                    className={`truncate text-[10px] font-bold uppercase tracking-[0.05em] ${
                      rejectedHere
                        ? 'text-[#FF5738]'
                        : reached
                          ? 'text-[#171717]'
                          : 'text-[#171717]/40'
                    }`}
                  >
                    {rejectedHere ? 'Rejected' : step.label}
                  </p>
                </div>
              )
            })}
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-[#FF5738]/40 bg-[#FF5738]/10 px-4 py-3 text-[13px] font-semibold text-[#171717]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5738]" />
            <span>{error}</span>
          </div>
        )}

        {/* Caption & Details */}
        <div className="rounded-xl border border-[#171717]/10 bg-[#FFFFFF] p-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#171717]/48">
            Caption
          </p>
          <p className="mt-2 whitespace-pre-wrap text-[14px] font-medium leading-relaxed text-[#171717]">
            {post.caption || 'No caption added yet.'}
          </p>
          {post.assetUrl && (
            <a
              href={post.assetUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-block text-[12px] font-bold text-[#FF5738] underline-offset-2 hover:underline"
            >
              View attached asset link
            </a>
          )}
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 border-t border-[#171717]/8 pt-3 text-[11.5px] font-medium text-[#171717]/55">
            <span>Author: {post.author?.name || '—'}</span>
            {post.publishedAt && (
              <span>Simulated published: {formatDateTime(post.publishedAt)}</span>
            )}
          </div>
        </div>

        {/* Role-based Review Controls */}
        {post.status === 'PENDING_APPROVAL' && (
          <div className="rounded-xl border border-[#171717]/12 bg-[#F5E9E2]/65 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-[#171717]">
                Review Decision
              </p>
              {!canReview && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#171717]/65">
                  <ShieldAlert className="h-3.5 w-3.5 text-[#FF5738]" />
                  Admin reviewer required
                </span>
              )}
            </div>

            {canReview ? (
              <>
                <textarea
                  rows={2}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Optional note for approval, or required reason when rejecting..."
                  className="mt-3 w-full rounded-xl border border-[#171717]/15 bg-[#FFFFFF] px-3.5 py-2.5 text-[13px] font-medium text-[#171717] placeholder:text-[#171717]/40 focus:border-[#171717] focus:outline-none"
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={Boolean(actionLoading)}
                    onClick={() => runAction('approve', () => onApprove(post.id, reviewComment))}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#171717] px-4 py-2 text-[12.5px] font-bold text-[#FFF9F5] hover:bg-[#FF5738] hover:text-[#171717] disabled:opacity-60"
                  >
                    {actionLoading === 'approve' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    )}
                    Approve post
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(actionLoading)}
                    onClick={() => {
                      if (reviewComment.trim().length < 3) {
                        setError('Please enter a brief review comment (at least 3 characters) before rejecting.')
                        return
                      }
                      runAction('reject', () => onReject(post.id, reviewComment.trim()))
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#FF5738]/45 bg-[#FFFFFF] px-4 py-2 text-[12.5px] font-bold text-[#171717] hover:bg-[#FF5738] disabled:opacity-60"
                  >
                    {actionLoading === 'reject' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5" />
                    )}
                    Reject with comment
                  </button>
                </div>
              </>
            ) : (
              <p className="mt-2 text-[12.5px] font-medium text-[#171717]/68">
                This post is waiting for an authorized Admin reviewer to approve or reject it.
              </p>
            )}
          </div>
        )}

        {/* Workflow & Management Actions */}
        {canManage && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[#171717]/10 py-3.5">
            <div className="flex flex-wrap items-center gap-2">
              {['DRAFT', 'CHANGES_REQUESTED'].includes(post.status) && (
                <button
                  type="button"
                  disabled={Boolean(actionLoading)}
                  onClick={() => runAction('submit', () => onSubmitReview(post.id))}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FF5738] px-4 py-2 text-[12.5px] font-bold text-[#171717] hover:bg-[#171717] hover:text-[#FFF9F5] disabled:opacity-60"
                >
                  {actionLoading === 'submit' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  Submit for review
                </button>
              )}

              {post.status === 'APPROVED' && (
                <button
                  type="button"
                  disabled={Boolean(actionLoading)}
                  onClick={() => runAction('schedule', () => onSchedule(post))}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#171717] px-4 py-2 text-[12.5px] font-bold text-[#FFF9F5] hover:bg-[#FF5738] hover:text-[#171717] disabled:opacity-60"
                >
                  {actionLoading === 'schedule' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <CalendarCheck className="h-3.5 w-3.5" />
                  )}
                  Schedule post
                </button>
              )}

              {['APPROVED', 'SCHEDULED'].includes(post.status) && (
                <button
                  type="button"
                  disabled={Boolean(actionLoading)}
                  onClick={() => runAction('publish', () => onPublishSimulated(post.id))}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#171717]/15 bg-[#F5E9E2] px-4 py-2 text-[12.5px] font-bold text-[#171717] hover:bg-[#FF5738] disabled:opacity-60"
                >
                  {actionLoading === 'publish' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  Publish (Simulated)
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onEdit(post)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#171717]/15 bg-[#FFFFFF] px-3.5 py-2 text-[12.5px] font-bold text-[#171717] hover:bg-[#F5E9E2]"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDeleteRequest(post)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#FF5738]/35 bg-[#FF5738]/10 px-3.5 py-2 text-[12.5px] font-bold text-[#171717] hover:bg-[#FF5738]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </div>
        )}

        {/* Approval History */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#171717]/50">
            Approval History ({post.approvals?.length || 0})
          </p>
          {post.approvals?.length ? (
            <ul className="mt-3 divide-y divide-[#171717]/8 rounded-xl border border-[#171717]/10 bg-[#FFFFFF] px-4">
              {post.approvals.map((entry) => (
                <li key={entry.id} className="flex flex-col gap-1 py-3 text-[12.5px] sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={entry.decision} label={entry.decision} />
                      <span className="font-bold text-[#171717]">
                        {entry.reviewer?.name || 'Reviewer'}
                      </span>
                    </div>
                    {entry.comment && (
                      <p className="mt-1 font-medium text-[#171717]/68">{entry.comment}</p>
                    )}
                  </div>
                  <span className="shrink-0 text-[11px] font-semibold text-[#171717]/45">
                    {formatDateTime(entry.decidedAt || entry.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 rounded-xl border border-dashed border-[#171717]/15 bg-[#FFF9F5] p-4 text-[12.5px] font-medium text-[#171717]/55">
              No approval events recorded yet. Submit this draft for review to start the audit trail.
            </p>
          )}
        </div>
      </div>
    </Modal>
  )
}
