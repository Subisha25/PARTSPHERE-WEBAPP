import { cn } from '../../lib/utils';

/**
 * Official VRepair Brand Logo.
 * Symbol: Interlocking precision V-chevron combining a teal service arm,
 * a subtle metallic-gold wrench bevel, and a central spare-part pivot ring.
 * Supports full horizontal lockup and icon-only compact mode on light & dark surfaces.
 */
export function BrandLogo({
  inverted = false,
  compact = false,
  className,
}: {
  inverted?: boolean;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <div
        className={cn(
          'h-9 w-9 rounded-xl flex items-center justify-center shrink-0 border shadow-xs',
          inverted
            ? 'bg-gradient-to-br from-[#0F2F3B] to-[#081A22] border-[#35B7A1]/40'
            : 'bg-[var(--color-primary)] border-[var(--color-primary)]',
        )}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
        >
          {/* Left precision teal V-arm */}
          <path
            d="M5.5 7.5H10.8L16 21.8L13.3 25.5L5.5 7.5Z"
            fill="var(--color-accent, #35B7A1)"
          />
          {/* Right metallic-gold angled wrench/repair arm */}
          <path
            d="M26.5 7.5H21.2L16 21.8L18.7 25.5L26.5 7.5Z"
            fill="#D9B77E"
          />
          {/* Bottom precision tip cap */}
          <path
            d="M13.3 25.5L16 27.6L18.7 25.5L16 21.8L13.3 25.5Z"
            fill="#FFFFFF"
            fillOpacity="0.9"
          />
          {/* Center spare-part pivot gear / bearing ring */}
          <circle
            cx="16"
            cy="11.5"
            r="3.2"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            fill="none"
            opacity="0.92"
          />
          <circle cx="16" cy="11.5" r="1.2" fill="var(--color-accent, #35B7A1)" />
        </svg>
      </div>
      {!compact && (
        <div className="min-w-0 leading-tight">
          <div
            className={cn(
              'font-display text-[15.5px] font-extrabold tracking-[0.01em]',
              inverted ? 'text-white' : 'text-[var(--color-heading)]',
            )}
          >
            <span className={inverted ? 'text-[#35B7A1]' : 'text-[var(--color-secondary)]'}>V</span>
            <span>Repair</span>
          </div>
          <div
            className={cn(
              'text-[9.5px] tracking-[0.03em] font-medium truncate',
              inverted ? 'text-[#B8D0CA]' : 'text-[var(--color-secondary)]',
            )}
          >
            Verified Parts. Trusted Repairs.
          </div>
        </div>
      )}
    </div>
  );
}
