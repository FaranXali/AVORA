import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { TopHeader } from './TopHeader'
import { NAV_ITEMS } from '../../data/demoData'

export function AppShell() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { pathname } = useLocation()

  const currentNav =
    NAV_ITEMS.find((item) =>
      item.path === '/' ? pathname === '/' : pathname.startsWith(item.path)
    ) || NAV_ITEMS[0]

  useEffect(() => {
    document.title = `${currentNav.label} · AVORA`
  }, [currentNav.label])

  return (
    <div className="flex min-h-screen w-full bg-[#FFF9F5] text-[#171717]">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col bg-[#FFF9F5]">
        <TopHeader
          currentNav={currentNav}
          onOpenMobile={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 bg-dot-editorial-soft">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-6 sm:py-9 lg:px-10 lg:py-10">
            <Outlet />
          </div>
        </main>

        <footer className="border-t border-[#171717]/8 bg-[#FFF9F5] px-4 py-5 sm:px-6 lg:px-10">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-2 text-[12px] font-medium text-[#171717]/50 sm:flex-row sm:items-center sm:justify-between">
            <p>
              <span className="font-extrabold text-[#171717]">AVORA</span> — Marketing, in motion.
              <span className="mx-2 text-[#FF5738]">•</span>
              Milestone 1 Visual Foundation
            </p>
            <p>All metrics and records displayed are fictional demo data.</p>
          </div>
        </footer>
      </div>
    </div>
  )
}
