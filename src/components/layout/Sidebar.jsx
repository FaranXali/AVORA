import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Megaphone,
  CalendarDays,
  Sparkles,
  Users,
  Wallet,
  BarChart3,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  X,
} from 'lucide-react'
import { AvoraLogo } from '../ui/AvoraLogo'
import { NAV_ITEMS } from '../../data/demoData'
import { useAuth } from '../../hooks/useAuth'
import { formatRoleLabel } from '../../utils/roles'

const ICON_MAP = {
  LayoutDashboard,
  Megaphone,
  CalendarDays,
  Sparkles,
  Users,
  Wallet,
  BarChart3,
  Settings,
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const { user, logout } = useAuth()
  const displayName = user?.name || 'AVORA User'
  const displayInitials = user?.initials || 'AV'
  const displayRole = formatRoleLabel(user?.role)

  return (
    <>
      {/* Mobile scrim */}
      <div
        className={`fixed inset-0 z-40 bg-[#171717]/50 transition-opacity duration-200 lg:hidden ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-[#171717] text-[#FFF9F5] transition-all duration-200 ease-out lg:sticky lg:top-0 lg:z-30 lg:h-screen lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0 w-[272px]' : '-translate-x-full w-[272px]'
        } ${collapsed ? 'lg:w-[86px]' : 'lg:w-[264px]'}`}
        aria-label="Primary navigation"
      >
        {/* Top brand bar */}
        <div
          className={`flex h-[76px] shrink-0 items-center border-b border-[#FFF9F5]/10 px-5 ${
            collapsed ? 'lg:justify-center lg:px-0' : 'justify-between'
          }`}
        >
          <NavLink
            to="/"
            onClick={onCloseMobile}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5738] rounded-xl"
            title="AVORA — Dashboard"
          >
            <AvoraLogo collapsed={collapsed} theme="dark" />
          </NavLink>

          <button
            type="button"
            onClick={onCloseMobile}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#FFF9F5]/65 transition-colors hover:bg-[#FFF9F5]/10 hover:text-[#FFF9F5] lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation links */}
        <div className="sidebar-scroll flex-1 overflow-y-auto px-3 py-6">
          {!collapsed && (
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#FFF9F5]/40">
              Workspace
            </p>
          )}

          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = ICON_MAP[item.icon]
              return (
                <NavLink
                  key={item.id}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={onCloseMobile}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `group relative flex items-center rounded-xl text-[14px] font-semibold transition-all duration-200 ${
                      collapsed
                        ? 'justify-center px-0 py-3 lg:mx-auto lg:h-11 lg:w-11'
                        : 'gap-3 px-3.5 py-2.5'
                    } ${
                      isActive
                        ? 'bg-[#FF5738] text-[#171717] font-bold'
                        : 'text-[#FFF9F5]/72 hover:bg-[#FFF9F5]/8 hover:text-[#FFF9F5]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 transition-transform duration-200 ${
                          isActive
                            ? 'text-[#171717]'
                            : 'text-[#FFF9F5]/60 group-hover:text-[#FFF9F5]'
                        }`}
                        strokeWidth={isActive ? 2.25 : 1.9}
                      />
                      {!collapsed && (
                        <span className="truncate tracking-[-0.01em]">{item.label}</span>
                      )}
                      {!collapsed && isActive && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#171717]" />
                      )}
                    </>
                  )}
                </NavLink>
              )
            })}
          </nav>

          {/* Editorial Milestone note when expanded */}
          {!collapsed && (
            <div className="mt-8 rounded-xl border border-[#FFF9F5]/10 bg-[#FFF9F5]/[0.04] p-4 bg-dot-ink">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center rounded-full bg-[#FF5738] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.1em] text-[#171717]">
                  M1 Shell
                </span>
                <span className="text-[11px] font-semibold text-[#FFF9F5]/45">v0.1</span>
              </div>
              <p className="mt-2.5 text-[12px] font-medium leading-[1.45] text-[#FFF9F5]/72">
                Visual foundation using fictional demo data. Backend modules come next.
              </p>
            </div>
          )}
        </div>

        {/* Bottom collapse toggle + demo user profile */}
        <div className="shrink-0 border-t border-[#FFF9F5]/10 p-3">
          <button
            type="button"
            onClick={onToggleCollapse}
            className={`mb-2 hidden w-full items-center rounded-xl py-2 text-[12px] font-semibold text-[#FFF9F5]/55 transition-colors hover:bg-[#FFF9F5]/8 hover:text-[#FFF9F5] lg:flex ${
              collapsed ? 'justify-center px-0' : 'gap-2.5 px-3'
            }`}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4" />
                <span>Collapse sidebar</span>
              </>
            )}
          </button>

          <div
            className={`flex items-center rounded-xl bg-[#FFF9F5]/[0.06] p-2.5 ${
              collapsed ? 'lg:flex-col lg:justify-center lg:gap-2 lg:p-2' : 'gap-3'
            }`}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F5E9E2] text-[12px] font-extrabold tracking-[-0.02em] text-[#171717]">
              {displayInitials}
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-bold text-[#FFF9F5]">
                  {displayName}
                </p>
                <p className="truncate text-[11px] font-medium text-[#FFF9F5]/52">
                  {displayRole}
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={logout}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#FFF9F5]/55 transition-colors hover:bg-[#FF5738] hover:text-[#171717]"
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
