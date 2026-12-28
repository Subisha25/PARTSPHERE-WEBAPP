import { forwardRef, useState, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes, type ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '../../lib/utils';

interface FieldWrapperProps {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}

export function FieldWrapper({
  label,
  error,
  hint,
  required,
  htmlFor,
  children,
  className,
}: FieldWrapperProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="text-xs font-medium text-[#243447] tracking-[0.01em]"
        >
          {label}
          {required && <span className="text-[#B42318] ml-0.5">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs text-[#B42318]">{error}</p>
      ) : hint ? (
        <p className="text-xs text-[#8292A1]">{hint}</p>
      ) : null}
    </div>
  );
}

const baseInputClasses =
  'w-full rounded-lg border bg-[var(--color-input-bg)] text-sm text-[var(--color-text-secondary)] placeholder:text-[var(--color-text-subtle)] transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring-soft)] focus:border-[var(--color-secondary)] disabled:bg-[var(--color-page-bg)] disabled:text-[var(--color-text-subtle)] disabled:cursor-not-allowed';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightElement?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, required, leftIcon, rightElement, id, className, type, onWheel, ...props },
  ref,
) {
  const inputId = id || props.name;
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const effectiveType = isPassword ? (showPassword ? 'text' : 'password') : type;
  const resolvedRight =
    rightElement ??
    (isPassword ? (
      <button
        type="button"
        onClick={() => setShowPassword((prev) => !prev)}
        className="text-[#8292A1] hover:text-[#102A35] transition-colors p-0.5 rounded focus:outline-none focus:ring-2 focus:ring-[#35B7A1]/40"
        aria-label={showPassword ? 'Hide password' : 'Show password'}
      >
        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    ) : undefined);

  return (
    <FieldWrapper label={label} error={error} hint={hint} required={required} htmlFor={inputId}>
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="absolute left-3 text-[#8292A1] pointer-events-none flex items-center">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          type={effectiveType}
          required={required}
          {...props}
          className={cn(
            baseInputClasses,
            'h-9.5 px-3',
            Boolean(leftIcon) && 'pl-9',
            Boolean(resolvedRight) && 'pr-10',
            error ? 'border-[#D92D20] focus:ring-[#D92D20]/20 focus:border-[#D92D20]' : 'border-[var(--color-input-border)]',
            className,
          )}
          onWheel={(e) => {
            if (effectiveType === 'number') {
              e.currentTarget.blur();
            }
            onWheel?.(e);
          }}
        />
        {resolvedRight && (
          <span className="absolute right-2.5 flex items-center">{resolvedRight}</span>
        )}
      </div>
    </FieldWrapper>
  );
});

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, hint, required, id, className, rows = 3, ...props },
  ref,
) {
  const inputId = id || props.name;
  return (
    <FieldWrapper label={label} error={error} hint={hint} required={required} htmlFor={inputId}>
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        required={required}
        className={cn(
          baseInputClasses,
          'px-3 py-2 resize-y',
          error ? 'border-[#D92D20] focus:ring-[#D92D20]/20 focus:border-[#D92D20]' : 'border-[#CBD8D2]',
          className,
        )}
        {...props}
      />
    </FieldWrapper>
  );
});

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: SelectOption[];
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, error, hint, required, options, placeholder, id, className, ...props },
  ref,
) {
  const inputId = id || props.name;
  return (
    <FieldWrapper label={label} error={error} hint={hint} required={required} htmlFor={inputId}>
      <select
        ref={ref}
        id={inputId}
        required={required}
        className={cn(
          baseInputClasses,
          'h-9.5 px-3 pr-8',
          error ? 'border-[#D92D20] focus:ring-[#D92D20]/20 focus:border-[#D92D20]' : 'border-[#CBD8D2]',
          className,
        )}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </FieldWrapper>
  );
});
