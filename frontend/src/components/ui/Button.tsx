import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'champagne';
type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--color-primary)] text-[var(--color-text-on-primary)] hover:bg-[var(--color-primary-hover)] active:bg-[var(--color-primary-active)] border border-[var(--color-primary)] shadow-xs',
  secondary:
    'bg-[var(--color-secondary)] text-[var(--color-text-on-secondary)] hover:bg-[var(--color-secondary-hover)] active:bg-[var(--color-secondary-hover)] border border-[var(--color-secondary)] shadow-xs',
  outline:
    'bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-page-bg)] border border-[var(--color-border-strong)] hover:border-[var(--color-secondary)]/60',
  ghost:
    'bg-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-border)]/60 border border-transparent',
  danger:
    'bg-[#B42318] text-white hover:bg-[#912018] border border-[#B42318] shadow-xs',
  champagne:
    'bg-[#FBF6EC] text-[#7A5923] hover:bg-[#F5E9D3] border border-[#D9B77E]',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs rounded-md gap-1.5',
  md: 'h-9.5 px-4 text-sm rounded-lg gap-2',
  lg: 'h-11 px-5 text-sm rounded-lg gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-colors duration-150 cursor-pointer select-none whitespace-nowrap disabled:opacity-55 disabled:cursor-not-allowed',
        variantStyles[variant],
        sizeStyles[size],
        className,
      )}
      {...props}
    >
      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : leftIcon}
      <span>{children}</span>
      {!isLoading && rightIcon}
    </button>
  );
}
