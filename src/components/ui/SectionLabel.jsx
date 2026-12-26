export function SectionLabel({ children, variant = 'coral', className = '' }) {
  const styles = {
    coral: 'bg-[#FF5738] text-[#FFF9F5]',
    ink: 'bg-[#171717] text-[#FFF9F5]',
    peach: 'bg-[#F5E9E2] text-[#171717]',
    outline: 'border border-[#171717]/15 bg-transparent text-[#171717]',
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.09em] leading-none ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  )
}
