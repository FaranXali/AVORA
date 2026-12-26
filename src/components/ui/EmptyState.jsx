export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#171717]/18 bg-[#FFFFFF] px-6 py-14 text-center">
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5E9E2] text-[#171717]">
          <Icon className="h-5 w-5" strokeWidth={1.9} />
        </div>
      )}
      <h3 className="text-[18px] font-extrabold tracking-[-0.02em] text-[#171717]">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-[13.5px] font-medium leading-relaxed text-[#171717]/60">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
