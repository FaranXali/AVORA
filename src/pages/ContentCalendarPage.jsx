import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  AlertCircle,
} from 'lucide-react'
import { campaignsApi, postsApi } from '../services/api'
import { useAuth } from '../hooks/useAuth'
import { SectionLabel } from '../components/ui/SectionLabel'
import { StatusBadge } from '../components/ui/StatusBadge'
import { EmptyState } from '../components/ui/EmptyState'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { PostFormModal } from '../components/calendar/PostFormModal'
import { PostDetailModal } from '../components/calendar/PostDetailModal'
import {
  PLATFORM_OPTIONS,
  POST_STATUS_OPTIONS,
  formatDateTime,
  getPlatformLabel,
  getPostStatusLabel,
  isManagerOrAdmin,
} from '../utils/marketing'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function toDayKey(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getMonthGrid(anchorDate) {
  const year = anchorDate.getFullYear()
  const month = anchorDate.getMonth()
  const firstOfMonth = new Date(year, month, 1)
  const startDay = firstOfMonth.getDay()
  const gridStart = new Date(year, month, 1 - startDay)

  return Array.from({ length: 42 }, (_, idx) => {
    const cellDate = new Date(gridStart)
    cellDate.setDate(gridStart.getDate() + idx)
    return {
      date: cellDate,
      key: toDayKey(cellDate),
      inCurrentMonth: cellDate.getMonth() === month,
    }
  })
}

function getWeekGrid(anchorDate) {
  const day = anchorDate.getDay()
  const start = new Date(anchorDate)
  start.setDate(anchorDate.getDate() - day)
  return Array.from({ length: 7 }, (_, idx) => {
    const cellDate = new Date(start)
    cellDate.setDate(start.getDate() + idx)
    return {
      date: cellDate,
      key: toDayKey(cellDate),
      inCurrentMonth: true,
    }
  })
}

export function ContentCalendarPage() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const canManage = isManagerOrAdmin(user)

  const [view, setView] = useState('month')
  const [cursorDate, setCursorDate] = useState(() => new Date())
  const [campaigns, setCampaigns] = useState([])
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  const [campaignFilter, setCampaignFilter] = useState(searchParams.get('campaignId') || '')
  const [channelFilter, setChannelFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [formOpen, setFormOpen] = useState(false)
  const [editingPost, setEditingPost] = useState(null)
  const [defaultDate, setDefaultDate] = useState('')
  const [saving, setSaving] = useState(false)

  const [selectedPostId, setSelectedPostId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const [todayKey] = useState(() => toDayKey(new Date()))

  const showToast = (msg) => {
    setFeedback(msg)
    setTimeout(() => setFeedback(''), 3500)
  }

  const loadData = useCallback(async () => {
    try {
      setError('')
      const [postsRes, campaignsRes] = await Promise.all([
        postsApi.list({
          campaignId: campaignFilter,
          channel: channelFilter,
          status: statusFilter,
        }),
        campaignsApi.list({ sortBy: 'createdAt', sortOrder: 'desc' }),
      ])
      setPosts(postsRes?.data?.posts || [])
      setCampaigns(campaignsRes?.data?.campaigns || [])
    } catch (err) {
      setError(err?.message || 'Unable to load content calendar.')
    } finally {
      setLoading(false)
    }
  }, [campaignFilter, channelFilter, statusFilter])

  useEffect(() => {
    let active = true
    Promise.all([
      postsApi.list({
        campaignId: campaignFilter,
        channel: channelFilter,
        status: statusFilter,
      }),
      campaignsApi.list({ sortBy: 'createdAt', sortOrder: 'desc' }),
    ])
      .then(([postsRes, campaignsRes]) => {
        if (!active) return
        setError('')
        setPosts(postsRes?.data?.posts || [])
        setCampaigns(campaignsRes?.data?.campaigns || [])
      })
      .catch((err) => {
        if (!active) return
        setError(err?.message || 'Unable to load content calendar.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [campaignFilter, channelFilter, statusFilter])

  const selectedPost = useMemo(
    () => posts.find((p) => p.id === selectedPostId) || null,
    [posts, selectedPostId]
  )

  const postsByDay = useMemo(() => {
    const map = {}
    for (const post of posts) {
      if (!post.scheduledFor) continue
      const key = toDayKey(new Date(post.scheduledFor))
      if (!map[key]) map[key] = []
      map[key].push(post)
    }
    return map
  }, [posts])

  const calendarCells = useMemo(
    () => (view === 'month' ? getMonthGrid(cursorDate) : getWeekGrid(cursorDate)),
    [view, cursorDate]
  )

  const shiftPeriod = (direction) => {
    setCursorDate((prev) => {
      const next = new Date(prev)
      if (view === 'month') {
        next.setMonth(prev.getMonth() + direction)
      } else {
        next.setDate(prev.getDate() + direction * 7)
      }
      return next
    })
  }

  const periodLabel = useMemo(() => {
    if (view === 'month') {
      return cursorDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
    }
    const cells = getWeekGrid(cursorDate)
    const startLabel = cells[0].date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    })
    const endLabel = cells[6].date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
    return `${startLabel} – ${endLabel}`
  }, [view, cursorDate])

  const handleOpenCreate = (dayKey = '') => {
    setEditingPost(null)
    setDefaultDate(dayKey)
    setFormOpen(true)
  }

  const handleSavePost = async (payload) => {
    setSaving(true)
    try {
      if (editingPost?.id) {
        const res = await postsApi.update(editingPost.id, payload)
        showToast(res?.message || 'Post updated.')
      } else {
        const res = await postsApi.create(payload)
        showToast(res?.message || 'Draft post created.')
      }
      setFormOpen(false)
      setEditingPost(null)
      setDefaultDate('')
      await loadData()
    } finally {
      setSaving(false)
    }
  }

  const handleSubmitReview = async (id) => {
    const res = await postsApi.submitReview(id)
    showToast(res?.message || 'Submitted for review.')
    await loadData()
  }

  const handleApprove = async (id, comment) => {
    const res = await postsApi.approve(id, comment)
    showToast(res?.message || 'Post approved.')
    await loadData()
  }

  const handleReject = async (id, comment) => {
    const res = await postsApi.reject(id, comment)
    showToast(res?.message || 'Post rejected with feedback.')
    await loadData()
  }

  const handleSchedule = async (post) => {
    if (!post.scheduledFor) {
      setSelectedPostId(null)
      setEditingPost(post)
      setFormOpen(true)
      showToast('Pick a scheduled date and time first, then save and schedule.')
      return
    }
    const res = await postsApi.update(post.id, { status: 'SCHEDULED' })
    showToast(res?.message || 'Post scheduled.')
    await loadData()
  }

  const handlePublishSimulated = async (id) => {
    const res = await postsApi.update(id, { status: 'PUBLISHED' })
    showToast(
      res?.message || 'Published (simulated — no external social post was sent).'
    )
    await loadData()
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await postsApi.remove(deleteTarget.id)
      showToast(`"${deleteTarget.title}" deleted.`)
      setDeleteTarget(null)
      setSelectedPostId(null)
      await loadData()
    } catch (err) {
      setError(err?.message || 'Unable to delete post.')
    } finally {
      setDeleting(false)
    }
  }

  const upcomingPosts = useMemo(() => {
    return [...posts].sort((a, b) => {
      if (!a.scheduledFor && !b.scheduledFor) return 0
      if (!a.scheduledFor) return 1
      if (!b.scheduledFor) return -1
      return new Date(a.scheduledFor) - new Date(b.scheduledFor)
    })
  }, [posts])

  return (
    <div className="space-y-8">
      {/* Editorial header */}
      <section className="flex flex-col gap-5 border-b border-[#171717]/10 pb-7 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <SectionLabel variant="coral">Content Calendar</SectionLabel>
          <h2 className="mt-3 text-[32px] font-extrabold leading-[1.06] tracking-[-0.035em] text-[#171717] sm:text-[42px]">
            Publish with rhythm, not chaos.
          </h2>
          <p className="mt-2 max-w-2xl text-[14.5px] font-medium text-[#171717]/65">
            Draft, review, approve, and schedule posts. Publishing is simulated locally for Milestone 3 — no external social platform posts are sent.
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={() => handleOpenCreate('')}
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-[#171717] px-5 py-3 text-[13px] font-bold text-[#FFF9F5] transition-colors hover:bg-[#FF5738] hover:text-[#171717] lg:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>New post</span>
          </button>
        )}
      </section>

      {feedback && (
        <div className="rounded-xl bg-[#171717] px-4 py-3 text-[13px] font-semibold text-[#FFF9F5]">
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

      {/* Calendar toolbar & filters */}
      <section className="flex flex-col gap-4 rounded-2xl border border-[#171717]/10 bg-[#FFFFFF] p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => shiftPeriod(-1)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#171717]/12 bg-[#FFF9F5] text-[#171717] hover:bg-[#F5E9E2]"
              aria-label="Previous period"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <h3 className="min-w-[170px] text-center text-[17px] font-extrabold tracking-[-0.02em] text-[#171717]">
              {periodLabel}
            </h3>
            <button
              type="button"
              onClick={() => shiftPeriod(1)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#171717]/12 bg-[#FFF9F5] text-[#171717] hover:bg-[#F5E9E2]"
              aria-label="Next period"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setCursorDate(new Date())}
              className="ml-1 rounded-xl border border-[#171717]/12 px-3 py-1.5 text-[12px] font-bold text-[#171717] hover:bg-[#F5E9E2]"
            >
              Today
            </button>
          </div>

          <div className="inline-flex self-start rounded-full border border-[#171717]/10 bg-[#FFF9F5] p-1 sm:self-auto">
            {['month', 'week'].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setView(mode)}
                className={`rounded-full px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.06em] transition-colors ${
                  view === mode
                    ? 'bg-[#171717] text-[#FFF9F5]'
                    : 'text-[#171717]/58 hover:text-[#171717]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 gap-3 border-t border-[#171717]/8 pt-3 sm:grid-cols-3">
          <select
            value={campaignFilter}
            onChange={(e) => {
              const val = e.target.value
              setCampaignFilter(val)
              if (val) {
                setSearchParams({ campaignId: val })
              } else {
                setSearchParams({})
              }
            }}
            aria-label="Filter by campaign"
            className="rounded-xl border border-[#171717]/12 bg-[#FFF9F5] px-3.5 py-2 text-[13px] font-semibold text-[#171717] focus:border-[#171717] focus:outline-none"
          >
            <option value="">All campaigns</option>
            {campaigns.map((camp) => (
              <option key={camp.id} value={camp.id}>
                {camp.name}
              </option>
            ))}
          </select>

          <select
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value)}
            aria-label="Filter by platform"
            className="rounded-xl border border-[#171717]/12 bg-[#FFF9F5] px-3.5 py-2 text-[13px] font-semibold text-[#171717] focus:border-[#171717] focus:outline-none"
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
            aria-label="Filter by approval status"
            className="rounded-xl border border-[#171717]/12 bg-[#FFF9F5] px-3.5 py-2 text-[13px] font-semibold text-[#171717] focus:border-[#171717] focus:outline-none"
          >
            <option value="">All statuses</option>
            {POST_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Calendar grid */}
      {loading ? (
        <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-[#171717]/10 bg-[#FFFFFF] py-16 text-[13px] font-semibold text-[#171717]/60">
          <Loader2 className="h-4 w-4 animate-spin text-[#FF5738]" />
          <span>Loading calendar...</span>
        </div>
      ) : (
        <section className="overflow-x-auto rounded-2xl border border-[#171717]/10 bg-[#FFFFFF]">
          <div className="min-w-[700px]">
            <div className="grid grid-cols-7 border-b border-[#171717]/10 bg-[#FFF9F5]">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="px-3 py-2.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#171717]/50"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 divide-x divide-y divide-[#171717]/8">
              {calendarCells.map((cell) => {
                const dayPosts = postsByDay[cell.key] || []
                const isToday = cell.key === todayKey
                return (
                  <div
                    key={cell.key}
                    className={`group flex ${
                      view === 'week' ? 'min-h-[220px]' : 'min-h-[116px]'
                    } flex-col p-2 transition-colors ${
                      cell.inCurrentMonth ? 'bg-[#FFFFFF]' : 'bg-[#FFF9F5]/65'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-extrabold tabular-nums ${
                          isToday
                            ? 'bg-[#FF5738] text-[#171717]'
                            : cell.inCurrentMonth
                              ? 'text-[#171717]'
                              : 'text-[#171717]/32'
                        }`}
                      >
                        {cell.date.getDate()}
                      </span>
                      {canManage && (
                        <button
                          type="button"
                          onClick={() => handleOpenCreate(cell.key)}
                          title={`Add post on ${cell.key}`}
                          className="rounded-md p-1 text-[#171717]/30 opacity-0 transition-all hover:bg-[#F5E9E2] hover:text-[#171717] group-hover:opacity-100"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="mt-1.5 space-y-1">
                      {dayPosts.slice(0, view === 'week' ? 8 : 3).map((post) => {
                        const chipTone =
                          post.status === 'PUBLISHED' || post.status === 'PENDING_APPROVAL'
                            ? 'bg-[#FF5738] text-[#171717]'
                            : post.status === 'APPROVED'
                              ? 'bg-[#171717] text-[#FFF9F5]'
                              : 'bg-[#F5E9E2] text-[#171717]'
                        return (
                          <button
                            key={post.id}
                            type="button"
                            onClick={() => setSelectedPostId(post.id)}
                            className={`block w-full truncate rounded-lg px-2 py-1 text-left text-[11px] font-bold transition-transform hover:scale-[1.01] ${chipTone}`}
                            title={`${post.title} (${getPostStatusLabel(post.status)})`}
                          >
                            {post.title}
                          </button>
                        )
                      })}
                      {view === 'month' && dayPosts.length > 3 && (
                        <p className="px-1 text-[10px] font-bold text-[#171717]/50">
                          +{dayPosts.length - 3} more
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* Upcoming posts & unscheduled drafts list */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <SectionLabel variant="peach">Upcoming &amp; Drafts</SectionLabel>
            <h3 className="mt-2.5 text-[22px] font-extrabold tracking-[-0.03em] text-[#171717]">
              Content queue ({upcomingPosts.length})
            </h3>
          </div>
        </div>

        {upcomingPosts.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="No content posts yet"
            description="Create your first draft or send generated copy directly from AI Studio."
            action={
              canManage ? (
                <button
                  type="button"
                  onClick={() => handleOpenCreate('')}
                  className="inline-flex items-center gap-2 rounded-full bg-[#171717] px-5 py-2.5 text-[13px] font-bold text-[#FFF9F5] hover:bg-[#FF5738] hover:text-[#171717]"
                >
                  <Plus className="h-4 w-4" />
                  Create post
                </button>
              ) : null
            }
          />
        ) : (
          <div className="rounded-2xl border border-[#171717]/10 bg-[#FFFFFF] px-5 py-2">
            <ul className="divide-y divide-[#171717]/8">
              {upcomingPosts.map((post) => (
                <li key={post.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedPostId(post.id)}
                    className="flex w-full flex-col gap-2 py-4 text-left transition-colors hover:bg-[#FFF9F5] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-extrabold text-[#171717]">{post.title}</p>
                      <p className="mt-0.5 text-[12px] font-medium text-[#171717]/58">
                        {post.campaign?.name || 'No campaign'} · {getPlatformLabel(post.channel)} ·{' '}
                        {post.format || 'Post'} · {formatDateTime(post.scheduledFor)}
                      </p>
                    </div>
                    <StatusBadge
                      status={post.status}
                      label={getPostStatusLabel(post.status)}
                    />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {formOpen && (
        <PostFormModal
          key={editingPost?.id || defaultDate || 'new'}
          open={formOpen}
          onClose={() => {
            setFormOpen(false)
            setEditingPost(null)
            setDefaultDate('')
          }}
          onSubmit={handleSavePost}
          campaigns={campaigns}
          initialPost={editingPost}
          defaultDate={defaultDate}
          loading={saving}
        />
      )}

      <PostDetailModal
        open={Boolean(selectedPost)}
        onClose={() => setSelectedPostId(null)}
        post={selectedPost}
        user={user}
        onEdit={(post) => {
          setSelectedPostId(null)
          setEditingPost(post)
          setFormOpen(true)
        }}
        onDeleteRequest={(post) => setDeleteTarget(post)}
        onSubmitReview={handleSubmitReview}
        onApprove={handleApprove}
        onReject={handleReject}
        onSchedule={handleSchedule}
        onPublishSimulated={handlePublishSimulated}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        loading={deleting}
        title="Delete content post?"
        message={`Permanently delete "${deleteTarget?.title || ''}" and its approval history?`}
        confirmLabel="Delete post"
      />
    </div>
  )
}
