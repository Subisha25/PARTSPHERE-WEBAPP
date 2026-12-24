import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Plus, Search, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { FieldWrapper } from './Input';

export interface SearchableOption {
  value: string;
  label: string;
  sublabel?: string;
}

export interface SearchableSelectProps {
  label?: string;
  name?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  placeholder?: string;
  value: string;
  options: SearchableOption[];
  onChange: (value: string) => void;
  allowCustom?: boolean;
  customActionLabel?: string;
  onCreateCustom?: (query: string) => void | Promise<void>;
  disabled?: boolean;
  className?: string;
}

export function SearchableSelect({
  label,
  name,
  required,
  error,
  hint,
  placeholder = 'Type to search...',
  value,
  options,
  onChange,
  allowCustom = false,
  customActionLabel = 'Use',
  onCreateCustom,
  disabled = false,
  className,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  useEffect(() => {
    if (open) {
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const selectedOption = options.find((o) => o.value === value);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        o.value.toLowerCase().includes(q) ||
        (o.sublabel && o.sublabel.toLowerCase().includes(q)),
    );
  }, [options, query]);

  const exactMatch = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return options.some((o) => o.label.toLowerCase() === q || o.value.toLowerCase() === q);
  }, [options, query]);

  const showCustom = query.trim() !== '' && !exactMatch && (allowCustom || Boolean(onCreateCustom));
  const totalItems = filtered.length + (showCustom ? 1 : 0);

  const displayLabel = selectedOption ? selectedOption.label : value || '';

  const selectOption = async (val: string, isCustom = false) => {
    if (isCustom && onCreateCustom) {
      await onCreateCustom(val);
    } else {
      onChange(val);
    }
    setOpen(false);
    setQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      setQuery('');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (totalItems > 0 ? (prev + 1) % totalItems : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (totalItems > 0 ? (prev - 1 + totalItems) % totalItems : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex < filtered.length) {
        void selectOption(filtered[activeIndex].value);
      } else if (showCustom) {
        void selectOption(query.trim(), true);
      }
    }
  };

  useEffect(() => {
    const node = listRef.current?.children[activeIndex] as HTMLElement | undefined;
    node?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  return (
    <FieldWrapper label={label} required={required} error={error} hint={hint} className={className}>
      <div ref={containerRef} data-field={name} className="relative" onKeyDown={handleKeyDown}>
        <button
          type="button"
          name={name}
          disabled={disabled}
          aria-expanded={open}
          aria-haspopup="listbox"
          onClick={() => setOpen((p) => !p)}
          className={cn(
            'w-full h-9.5 px-3 rounded-lg border bg-white text-sm text-left flex items-center justify-between gap-2 transition-colors cursor-pointer',
            error ? 'border-[#D92D20] ring-2 ring-[#D92D20]/15' : 'border-[#CBD8D2] hover:border-[#147D72]/60',
            open && 'ring-2 ring-[#35B7A1]/25 border-[#147D72]',
            disabled && 'bg-[#F4F7F5] text-[#8292A1] cursor-not-allowed',
          )}
        >
          <span className={cn('truncate', !displayLabel && 'text-[#8292A1]')}>
            {displayLabel || placeholder}
          </span>
          <div className="flex items-center gap-1 shrink-0">
            {value && !disabled && (
              <span
                role="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.stopPropagation();
                  onChange('');
                }}
                className="text-[#8292A1] hover:text-[#102A35] p-0.5 cursor-pointer"
                aria-label="Clear selection"
              >
                <X className="h-3.5 w-3.5" />
              </span>
            )}
            <ChevronDown className={cn('h-4 w-4 text-[#8292A1] transition-transform', open && 'rotate-180')} />
          </div>
        </button>

        {open && (
          <div className="absolute z-50 mt-1 w-full rounded-xl border border-[#CBD8D2] bg-white shadow-[0_12px_28px_-8px_rgba(16,42,53,0.18)] overflow-hidden">
            <div className="p-2 border-b border-[#E2EAE6] flex items-center gap-2 bg-[#F4F7F5]/60">
              <Search className="h-3.5 w-3.5 text-[#8292A1] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Type to filter..."
                className="w-full text-xs bg-transparent outline-none text-[#243447] placeholder:text-[#8292A1]"
              />
            </div>

            <ul ref={listRef} role="listbox" className="max-h-56 overflow-y-auto py-1 text-xs">
              {filtered.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isActive = idx === activeIndex;
                return (
                  <li key={opt.value} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => void selectOption(opt.value)}
                      className={cn(
                        'w-full px-3 py-2 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer',
                        isActive && 'bg-[#E8F4F2]/80',
                        isSelected && 'bg-[#E8F4F2] text-[#102A35] font-semibold',
                      )}
                    >
                      <div className="min-w-0">
                        <p className="truncate">{opt.label}</p>
                        {opt.sublabel && <p className="text-[10px] text-[#8292A1] font-mono truncate">{opt.sublabel}</p>}
                      </div>
                      {isSelected && <Check className="h-3.5 w-3.5 text-[#147D72] shrink-0" />}
                    </button>
                  </li>
                );
              })}

              {showCustom && (
                <li className="border-t border-[#E2EAE6] mt-1 pt-1 px-1">
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(filtered.length)}
                    onClick={() => void selectOption(query.trim(), true)}
                    className={cn(
                      'w-full px-2.5 py-2 rounded-lg text-left flex items-center gap-1.5 text-[#147D72] font-medium cursor-pointer',
                      activeIndex === filtered.length ? 'bg-[#E8F4F2]' : 'hover:bg-[#E8F4F2]',
                    )}
                  >
                    <Plus className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">
                      {customActionLabel} &ldquo;{query.trim()}&rdquo;
                    </span>
                  </button>
                </li>
              )}

              {filtered.length === 0 && !showCustom && (
                <li className="px-3 py-4 text-center text-[#8292A1]">No matching options found.</li>
              )}
            </ul>
          </div>
        )}
      </div>
    </FieldWrapper>
  );
}
