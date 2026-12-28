import type { ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react';
import { cn } from '../../lib/utils';

type AlertVariant = 'info' | 'success' | 'warning' | 'danger';

const alertStyles: Record<AlertVariant, { box: string; icon: typeof Info; iconColor: string }> = {
  info: {
    box: 'bg-[var(--color-info-bg)] border-[var(--color-info-border)] text-[#1E3A8A]',
    icon: Info,
    iconColor: 'text-[var(--color-info)]',
  },
  success: {
    box: 'bg-[var(--color-success-bg)] border-[var(--color-success-border)] text-[#0F514A]',
    icon: CheckCircle2,
    iconColor: 'text-[var(--color-success)]',
  },
  warning: {
    box: 'bg-[var(--color-warning-bg)] border-[var(--color-warning-border)] text-[#6F4E17]',
    icon: TriangleAlert,
    iconColor: 'text-[var(--color-warning)]',
  },
  danger: {
    box: 'bg-[var(--color-error-bg)] border-[var(--color-error-border)] text-[#912018]',
    icon: AlertCircle,
    iconColor: 'text-[var(--color-error)]',
  },
};

export function Alert({
  variant = 'info',
  title,
  children,
  className,
}: {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  const { box, icon: Icon, iconColor } = alertStyles[variant];
  return (
    <div
      role="alert"
      className={cn('flex items-start gap-3 rounded-lg border px-4 py-3 text-sm', box, className)}
    >
      <Icon className={cn('h-4.5 w-4.5 shrink-0 mt-0.5', iconColor)} />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold text-[13px] mb-0.5">{title}</p>}
        <div className="text-xs leading-relaxed opacity-95">{children}</div>
      </div>
    </div>
  );
}
