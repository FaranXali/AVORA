import { Loader2, AlertTriangle } from 'lucide-react'
import { Modal } from './Modal'

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Confirm action',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  loading = false,
}) {
  return (
    <Modal open={open} onClose={loading ? undefined : onClose} title={title} size="sm">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF5738]/12 text-[#FF5738]">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <p className="pt-1 text-[13.5px] font-medium leading-relaxed text-[#171717]/75">
          {message}
        </p>
      </div>

      <div className="mt-6 flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="rounded-xl border border-[#171717]/15 bg-[#FFFFFF] px-4 py-2.5 text-[13px] font-bold text-[#171717] transition-colors hover:bg-[#F5E9E2] disabled:opacity-50"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-[#FF5738] px-4 py-2.5 text-[13px] font-bold text-[#171717] transition-colors hover:bg-[#171717] hover:text-[#FFF9F5] disabled:opacity-60"
        >
          {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          <span>{confirmLabel}</span>
        </button>
      </div>
    </Modal>
  )
}
