import { cn } from '../../lib/utils';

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
          'h-9 w-9 rounded-lg flex items-center justify-center shrink-0 border',
          inverted
            ? 'bg-[#183B4A] border-[#35B7A1]/35'
            : 'bg-[var(--color-primary)] border-[var(--color-primary)]',
        )}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 2.5L20.5 7.25V16.75L12 21.5L3.5 16.75V7.25L12 2.5Z"
            stroke="#35B7A1"
            strokeWidth="1.8"
          />
          <circle cx="12" cy="12" r="3.4" stroke="#D9B77E" strokeWidth="1.8" />
          <path
            d="M12 2.5V8.6M20.5 7.25L15 10.3M3.5 7.25L9 10.3"
            stroke="#35B7A1"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.7"
          />
        </svg>
      </div>
      {!compact && (
        <div className="min-w-0 leading-tight">
          <div
            className={cn(
              'font-display text-[15px] font-bold tracking-[0.06em]',
              inverted ? 'text-white' : 'text-[var(--color-primary)]',
            )}
          >
            PARTSPHERE
          </div>
          <div
            className={cn(
              'text-[10px] tracking-[0.04em] font-medium truncate',
              inverted ? 'text-[#35B7A1]' : 'text-[var(--color-secondary)]',
            )}
          >
            Verified Parts. Trusted Supply.
          </div>
        </div>
      )}
    </div>
  );
}
