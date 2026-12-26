import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, ChevronDown, Menu, Settings, ArrowUpRight, Sparkles, LogOut } from 'lucide-react'
import { DEMO_NOTIFICATIONS } from '../../data/demoData'
import { DemoBadge } from '../ui/DemoBadge'
import { useAuth } from '../../hooks/useAuth'
import { formatRoleLabel } from '../../utils/roles'

export function TopHeader({ currentNav, onOpenMobile }) {
  const { user, logout } = useAuth()
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [notifications, setNotifications] = useState(DEMO_NOTIFICATIONS)

  const firstName = user?.name?.split(/\s+/)[0] || 'Account'
  const initials = user?.initials || 'AV'
  const roleLabel = formatRoleLabel(user?.role)

  const notifRef = useRef(null)
  const profileRef = useRef(null)

  const unreadCount = notifications.filter((n) => n.unread).length

  useEffect(() => {
    function handleOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false)
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
    }
    function handleEscape(e) {
      if (e.key === 'Escape') {
        setNotifOpen(false)
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
  }

  return (
    <header className="sticky top-0 z-20 flex h-[76px] shrink-0 items-center justify-between border-b border-[#171717]/10 bg-[#FFF9F5] px-4 sm:px-6 lg:px-10">
      {/* Left: mobile trigger + title/breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#171717]/12 bg-[#FFFFFF] text-[#171717] transition-colors hover:bg-[#F5E9E2] lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/48">
            <span>AVORA</span>
            <span className="text-[#FF5738]">/</span>
            <span className="truncate text-[#171717]/68">{currentNav.breadcrumb}</span>
          </div>
          <h1 className="truncate text-[18px] font-extrabold tracking-[-0.025em] text-[#171717] sm:text-[20px]">
            {currentNav.label}
          </h1>
        </div>
      </div>

      {/* Right: status badge, notifications, avatar menu */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden md:block">
          <DemoBadge label="Demo Workspace" />
        </div>

        {/* Notification bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev)
              setProfileOpen(false)
            }}
            className={`relative flex h-10 w-10 items-center justify-center rounded-xl border transition-colors duration-200 ${
              notifOpen
                ? 'border-[#171717] bg-[#171717] text-[#FFF9F5]'
                : 'border-[#171717]/12 bg-[#FFFFFF] text-[#171717] hover:bg-[#F5E9E2]'
            }`}
            aria-label="Notifications"
            aria-expanded={notifOpen}
          >
            <Bell className="h-[18px] w-[18px]" strokeWidth={1.9} />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#FF5738] ring-2 ring-[#FFF9F5]" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2.5 w-[310px] sm:w-[340px] rounded-2xl border border-[#171717]/12 bg-[#FFFFFF] p-4 shadow-[0_14px_40px_rgba(23,23,23,0.10)]">
              <div className="flex items-center justify-between border-b border-[#171717]/8 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-extrabold text-[#171717]">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-[#FF5738] px-2 py-0.5 text-[10px] font-bold text-[#171717]">
                      {unreadCount}
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-[11px] font-bold text-[#171717]/60 underline-offset-2 transition-colors hover:text-[#FF5738] hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <ul className="mt-2 divide-y divide-[#171717]/6">
                {notifications.map((item) => (
                  <li key={item.id} className="flex gap-3 py-3">
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        item.unread ? 'bg-[#FF5738]' : 'bg-[#171717]/18'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-bold leading-snug text-[#171717]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[12px] leading-relaxed text-[#171717]/65">
                        {item.detail}
                      </p>
                      <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.06em] text-[#171717]/40">
                        {item.time} · Demo
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Profile avatar menu */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev)
              setNotifOpen(false)
            }}
            className="flex h-10 items-center gap-2.5 rounded-xl border border-[#171717]/12 bg-[#FFFFFF] pl-1.5 pr-2.5 transition-colors duration-200 hover:bg-[#F5E9E2]"
            aria-label="Account menu"
            aria-expanded={profileOpen}
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#171717] text-[11px] font-extrabold text-[#FFF9F5]">
              {initials}
            </span>
            <span className="hidden text-[13px] font-bold text-[#171717] sm:inline">
              {firstName}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-[#171717]/55 transition-transform duration-200 ${
                profileOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2.5 w-[250px] rounded-2xl border border-[#171717]/12 bg-[#FFFFFF] p-2 shadow-[0_14px_40px_rgba(23,23,23,0.10)]">
              <div className="rounded-xl bg-[#F5E9E2]/65 p-3">
                <p className="text-[13px] font-extrabold text-[#171717]">
                  {user?.name || 'AVORA User'}
                </p>
                <p className="truncate text-[11px] font-medium text-[#171717]/60">
                  {user?.email}
                </p>
                <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#171717] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-[#FFF9F5]">
                  {roleLabel}
                </p>
              </div>

              <div className="mt-1.5 space-y-0.5">
                <Link
                  to="/ai-studio"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center justify-between rounded-xl px-3 py-2 text-[13px] font-semibold text-[#171717] transition-colors hover:bg-[#F5E9E2]/70"
                >
                  <span className="flex items-center gap-2.5">
                    <Sparkles className="h-4 w-4 text-[#FF5738]" />
                    AI Studio preview
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#171717]/40" />
                </Link>
                <Link
                  to="/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center justify-between rounded-xl px-3 py-2 text-[13px] font-semibold text-[#171717] transition-colors hover:bg-[#F5E9E2]/70"
                >
                  <span className="flex items-center gap-2.5">
                    <Settings className="h-4 w-4 text-[#171717]/65" />
                    Workspace settings
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#171717]/40" />
                </Link>
                <div className="my-1 border-t border-[#171717]/8" />
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false)
                    logout()
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-semibold text-[#171717] transition-colors hover:bg-[#FF5738]/12"
                >
                  <LogOut className="h-4 w-4 text-[#FF5738]" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
