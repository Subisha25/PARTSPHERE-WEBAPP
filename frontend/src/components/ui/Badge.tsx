import type { ReactNode } from 'react';
import { cn, formatStatusLabel } from '../../lib/utils';

export type BadgeVariant =
  | 'neutral'
  | 'petrol'
  | 'emerald'
  | 'mint'
  | 'champagne'
  | 'danger'
  | 'info';

const variantClasses: Record<BadgeVariant, string> = {
  neutral: 'bg-[var(--color-page-bg)] text-[#475467] border-[var(--color-border-strong)]',
  petrol: 'bg-[var(--color-primary)]/10 text-[var(--color-primary)] border-[var(--color-primary)]/20',
  emerald: 'bg-[var(--color-accent-soft)] text-[var(--color-secondary)] border-[var(--color-secondary)]/25',
  mint: 'bg-[var(--color-accent-tint)] text-[var(--color-secondary-hover)] border-[var(--color-accent)]/35',
  champagne: 'bg-[#FBF6EC] text-[#8A611C] border-[#D9B77E]/70',
  danger: 'bg-[#FEF3F2] text-[#B42318] border-[#FECDCA]',
  info: 'bg-[#EEF4FF] text-[#1D4ED8] border-[#C7D7FE]',
};

const dotClasses: Record<BadgeVariant, string> = {
  neutral: 'bg-[#667085]',
  petrol: 'bg-[#102A35]',
  emerald: 'bg-[#147D72]',
  mint: 'bg-[#35B7A1]',
  champagne: 'bg-[#C4964C]',
  danger: 'bg-[#D92D20]',
  info: 'bg-[#2563EB]',
};

export function Badge({
  variant = 'neutral',
  dot = false,
  className,
  children,
}: {
  variant?: BadgeVariant;
  dot?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap leading-4',
        variantClasses[variant],
        className,
      )}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dotClasses[variant])} />}
      {children}
    </span>
  );
}

const statusVariantMap: Record<string, BadgeVariant> = {
  VERIFIED: 'emerald',
  APPROVED: 'emerald',
  COMPLETED: 'emerald',
  DELIVERED: 'emerald',
  PAYMENT_VERIFIED: 'emerald',
  ACCEPTED: 'mint',
  READY_FOR_DISPATCH: 'mint',
  DISPATCHED: 'info',
  CONFIRMED: 'petrol',
  UNDER_REVIEW: 'info',
  VISIT_SCHEDULED: 'info',
  SOURCING: 'info',
  QUOTED: 'petrol',
  PACKING: 'champagne',
  PENDING: 'champagne',
  PAYMENT_PENDING: 'champagne',
  PAYMENT_SUBMITTED: 'champagne',
  PAYMENT_VERIFICATION: 'champagne',
  MORE_INFO_REQUIRED: 'champagne',
  NEED_MORE_INFO: 'champagne',
  IDENTIFIED: 'neutral',
  INACTIVE: 'neutral',
  CLOSED: 'neutral',
  DECLINED: 'danger',
  REJECTED: 'danger',
  SUSPENDED: 'danger',
  DISPUTED: 'danger',
  CANCELLED: 'danger',
  SUPER_ADMIN: 'petrol',
  TECHNICIAN: 'emerald',
  VENDOR: 'champagne',
};

export function StatusBadge({ status }: { status: string }) {
  const variant = statusVariantMap[status.toUpperCase()] ?? 'neutral';
  return (
    <Badge variant={variant} dot>
      {formatStatusLabel(status)}
    </Badge>
  );
}
