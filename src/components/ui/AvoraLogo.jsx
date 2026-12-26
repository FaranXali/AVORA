export function AvoraLogo({ collapsed = false, theme = 'dark' }) {
  const textColor = theme === 'dark' ? 'text-[#FFF9F5]' : 'text-[#171717]'
  const subColor = theme === 'dark' ? 'text-[#FFF9F5]/55' : 'text-[#171717]/55'

  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FF5738] text-[#171717] transition-transform duration-200 hover:scale-[1.03]">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4.5 18.5L10.3 5.5H13.9L19.7 18.5H16.4L15.1 15.4H9.1L7.8 18.5H4.5ZM10.2 12.8H14L12.1 8.1L10.2 12.8Z"
            fill="#171717"
          />
          <circle cx="19" cy="6" r="2.2" fill="#FFF9F5" />
        </svg>
      </div>

      {!collapsed && (
        <div className="min-w-0 leading-none">
          <div className={`flex items-baseline text-[19px] font-extrabold tracking-[-0.04em] ${textColor}`}>
            <span>AVORA</span>
            <span className="ml-[1px] inline-block h-1.5 w-1.5 rounded-full bg-[#FF5738]" />
          </div>
          <p className={`mt-1 truncate text-[10px] font-semibold tracking-[0.04em] ${subColor}`}>
            Marketing, in motion.
          </p>
        </div>
      )}
    </div>
  )
}
