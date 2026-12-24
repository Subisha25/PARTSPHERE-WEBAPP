export function BrandMark({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#147D72] to-[#102A35] shadow-md ring-1 ring-[#35B7A1]/30">
        <svg viewBox="0 0 36 36" className="h-5 w-5" fill="none" aria-hidden="true">
          <path d="M18 3L31 10.5V25.5L18 33L5 25.5V10.5L18 3Z" stroke="#D9B77E" strokeWidth="2.2" />
          <path d="M18 9L25.5 13.3V22.7L18 27L10.5 22.7V13.3L18 9Z" stroke="#35B7A1" strokeWidth="1.8" />
          <circle cx="18" cy="18" r="3" fill="#FFFFFF" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className={`font-display text-sm font-extrabold tracking-[0.12em] ${light ? 'text-white' : 'text-[var(--text)]'}`}>
            PARTSPHERE
          </div>
          <div className={`text-[10px] font-medium tracking-wide ${light ? 'text-[#35B7A1]' : 'text-[#147D72] dark:text-[#35B7A1]'}`}>
            Docs Portal • v1.0
          </div>
        </div>
      )}
    </div>
  );
}
