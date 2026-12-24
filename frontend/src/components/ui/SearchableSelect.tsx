import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Loader2, Plus, X } from 'lucide-react';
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
  loading?: boolean;
  apiError?: string;
  className?: string;
}

/**
 * Direct-typing inline searchable combobox (NO inner popup search input).
 * Users click the field and type immediately; matching options filter underneath in real time.
 */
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
  loading = false,
  apiError,
  className,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [inputText, setInputText] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const selectedOption = useMemo(
    () => options.find((o) => o.value === value),
    [options, value],
  );

  const committedLabel = selectedOption ? selectedOption.label : value || '';
  const displayedValue = typing ? inputText : committedLabel;

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setTyping(false);
        setInputText('');
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const query = typing ? inputText.trim().toLowerCase() : '';

  const filtered = useMemo(() => {
    if (!query) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(query) ||
        o.value.toLowerCase().includes(query) ||
        (o.sublabel && o.sublabel.toLowerCase().includes(qOrEmpty(query))),
    );
  }, [options, query]);

  const exactMatch = useMemo(() => {
    if (!query) return true;
    return options.some(
      (o) => o.label.toLowerCase() === query || o.value.toLowerCase() === query,
    );
  }, [options, query]);

  const showCustom =
    typing && inputText.trim() !== '' && !exactMatch && (allowCustom || Boolean(onCreateCustom));
  const totalItems = filtered.length + (showCustom ? 1 : 0);

  useEffect(() => {
    if (!open) return;
    const node = listRef.current?.children[activeIndex] as HTMLElement | undefined;
    node?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  const commitSelection = async (val: string, isCustom = false) => {
    if (isCustom && onCreateCustom) {
      await onCreateCustom(val);
    } else {
      onChange(val);
    }
    setOpen(false);
    setTyping(false);
    setInputText('');
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    setInputText('');
    setTyping(false);
    setActiveIndex(0);
    inputRef.current?.focus();
    setOpen(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      setTyping(false);
      setInputText('');
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(0);
      } else if (totalItems > 0) {
        setActiveIndex((prev) => (prev + 1) % totalItems);
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(Math.max(0, totalItems - 1));
      } else if (totalItems > 0) {
        setActiveIndex((prev) => (prev - 1 + totalItems) % totalItems);
      }
      return;
    }

    if (e.key === 'Enter' && open) {
      e.preventDefault();
      if (activeIndex < filtered.length) {
        void commitSelection(filtered[activeIndex].value);
      } else if (showCustom) {
        void commitSelection(inputText.trim(), true);
      }
    }
  };

  const effectiveError = error || apiError;

  return (
    <FieldWrapper label={label} required={required} error={effectiveError} hint={hint} className={className}>
      <div ref={containerRef} data-field={name} className="relative">
        <div className="relative flex items-center">
          <input
            ref={inputRef}
            type="text"
            name={name}
            role="combobox"
            autoComplete="off"
            disabled={disabled}
            aria-expanded={open}
            aria-autocomplete="list"
            value={displayedValue}
            placeholder={loading ? 'Loading options...' : placeholder}
            onFocus={() => {
              if (!disabled) setOpen(true);
            }}
            onChange={(e) => {
              setTyping(true);
              setInputText(e.target.value);
              setActiveIndex(0);
              if (!open) setOpen(true);
              // Clear committed value cleanly if user erases input
              if (e.target.value === '' && value) {
                onChange('');
              }
            }}
            onKeyDown={handleKeyDown}
            className={cn(
              'w-full h-9.5 pl-3 pr-14 rounded-lg border bg-white text-sm text-[#243447] placeholder:text-[#8292A1] outline-none transition-colors',
              effectiveError
                ? 'border-[#D92D20] ring-2 ring-[#D92D20]/15'
                : 'border-[#CBD8D2] hover:border-[#147D72]/60 focus:border-[#147D72] focus:ring-2 focus:ring-[#35B7A1]/25',
              disabled && 'bg-[#F4F7F5] text-[#8292A1] cursor-not-allowed',
            )}
          />
          <div className="absolute right-2 flex items-center gap-1">
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-[#147D72]" />}
            {(value || (typing && inputText)) && !disabled && (
              <button
                type="button"
                tabIndex={-1}
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleClear}
                aria-label="Clear selection"
                className="p-0.5 text-[#8292A1] hover:text-[#102A35] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              tabIndex={-1}
              disabled={disabled}
              aria-label="Toggle options"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                if (disabled) return;
                if (open) {
                  setOpen(false);
                  setTyping(false);
                  setInputText('');
                } else {
                  setOpen(true);
                  inputRef.current?.focus();
                }
              }}
              className="p-0.5 text-[#8292A1] hover:text-[#102A35] cursor-pointer"
            >
              <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} />
            </button>
          </div>
        </div>

        {open && !disabled && (
          <div className="absolute z-50 mt-1 w-full rounded-xl border border-[#CBD8D2] bg-white shadow-[0_12px_28px_-8px_rgba(16,42,53,0.18)] overflow-hidden">
            <ul ref={listRef} role="listbox" className="max-h-56 overflow-y-auto py-1 text-xs">
              {loading ? (
                <li className="px-3 py-4 text-center text-[#8292A1]">Loading options...</li>
              ) : apiError ? (
                <li className="px-3 py-4 text-center text-[#B42318]">{apiError}</li>
              ) : (
                <>
                  {filtered.map((opt, idx) => {
                    const isSelected = opt.value === value;
                    const isActive = idx === activeIndex;
                    return (
                      <li key={opt.value} role="option" aria-selected={isSelected}>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => void commitSelection(opt.value)}
                          className={cn(
                            'w-full px-3 py-2 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer',
                            isActive && 'bg-[#E8F4F2]/85',
                            isSelected && 'bg-[#E8F4F2] text-[#102A35] font-semibold',
                          )}
                        >
                          <div className="min-w-0">
                            <p className="truncate">{opt.label}</p>
                            {opt.sublabel && (
                              <p className="text-[10px] text-[#8292A1] font-mono truncate">{opt.sublabel}</p>
                            )}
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
                        onMouseDown={(e) => e.preventDefault()}
                        onMouseEnter={() => setActiveIndex(filtered.length)}
                        onClick={() => void commitSelection(inputText.trim(), true)}
                        className={cn(
                          'w-full px-2.5 py-2 rounded-lg text-left flex items-center gap-1.5 text-[#147D72] font-medium cursor-pointer',
                          activeIndex === filtered.length ? 'bg-[#E8F4F2]' : 'hover:bg-[#E8F4F2]',
                        )}
                      >
                        <Plus className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">
                          {customActionLabel} &ldquo;{inputText.trim()}&rdquo;
                        </span>
                      </button>
                    </li>
                  )}

                  {filtered.length === 0 && !showCustom && (
                    <li className="px-3 py-4 text-center text-[#8292A1]">
                      No matching options found.
                    </li>
                  )}
                </>
              )}
            </ul>
          </div>
        )}
      </div>
    </FieldWrapper>
  );
}

function qOrEmpty(q: string): string {
  return q;
}
