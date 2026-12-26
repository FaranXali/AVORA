import { useEffect } from 'react'
import { X } from 'lucide-react'

export function Modal({ open, onClose, title, subtitle, size = 'lg', children }) {
  useEffect(() => {
    if (!open) return undefined
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    document.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  const sizeClass = {
    sm: 'max-w-[440px]',
    md: 'max-w-[560px]',
    lg: 'max-w-[680px]',
    xl: 'max-w-[820px]',
  }[size] || 'max-w-[680px]'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="fixed inset-0 bg-[#171717]/55 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={`relative z-10 flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border border-[#171717]/12 bg-[#FFFFFF] shadow-[0_24px_60px_rgba(23,23,23,0.22)] ${sizeClass}`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#171717]/10 bg-[#FFF9F5] px-6 py-5">
          <div className="min-w-0">
            <h3 className="text-[20px] font-extrabold tracking-[-0.025em] text-[#171717]">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-1 text-[13px] font-medium text-[#171717]/60">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#171717]/12 bg-[#FFFFFF] text-[#171717]/70 transition-colors hover:bg-[#171717] hover:text-[#FFF9F5]"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  )
}
