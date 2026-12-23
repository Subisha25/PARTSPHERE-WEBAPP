import { useRef, useState, type DragEvent } from 'react';
import { FileCheck2, UploadCloud, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface FileUploadProps {
  label: string;
  accept?: string;
  maxSizeMB?: number;
  hint?: string;
  required?: boolean;
  value?: File | null;
  onChange: (file: File | null) => void;
  error?: string;
}

export function FileUpload({
  label,
  accept = 'image/jpeg,image/png,image/webp,application/pdf',
  maxSizeMB = 5,
  hint,
  required,
  value,
  onChange,
  error: externalError,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const validateAndSelect = (file: File | null) => {
    setLocalError(null);
    if (!file) {
      onChange(null);
      return;
    }

    const allowed = accept.split(',').map((item) => item.trim());
    if (allowed.length > 0 && !allowed.includes('*/*')) {
      const matchesMime = allowed.some((rule) => {
        if (rule.endsWith('/*')) return file.type.startsWith(rule.slice(0, -1));
        if (rule.startsWith('.')) return file.name.toLowerCase().endsWith(rule.toLowerCase());
        return file.type === rule;
      });
      if (!matchesMime) {
        setLocalError('Unsupported file format. Please choose an allowed file type.');
        return;
      }
    }

    if (file.size > maxSizeMB * 1024 * 1024) {
      setLocalError(`File exceeds the ${maxSizeMB} MB limit.`);
      return;
    }

    onChange(file);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0] ?? null;
    validateAndSelect(file);
  };

  const errorMessage = externalError || localError;

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-[#243447]">
        {label}
        {required && <span className="text-[#B42318] ml-0.5">*</span>}
      </label>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(e) => validateAndSelect(e.target.files?.[0] ?? null)}
      />

      {value ? (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-[#147D72]/35 bg-[#E8F4F2]/55 px-3.5 py-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileCheck2 className="h-4.5 w-4.5 text-[#147D72] shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#102A35] truncate">{value.name}</p>
              <p className="text-[11px] text-[#5A6B7C]">
                {(value.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (inputRef.current) inputRef.current.value = '';
              validateAndSelect(null);
            }}
            aria-label="Remove selected file"
            className="p-1 rounded-md text-[#5A6B7C] hover:text-[#B42318] hover:bg-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={cn(
            'flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed px-4 py-5 text-center transition-colors cursor-pointer',
            dragging
              ? 'border-[#147D72] bg-[#E8F4F2]/70'
              : errorMessage
                ? 'border-[#D92D20] bg-[#FEF3F2]/40'
                : 'border-[#CBD8D2] bg-[#F4F7F5]/50 hover:border-[#147D72] hover:bg-[#E8F4F2]/35',
          )}
        >
          <UploadCloud className="h-5 w-5 text-[#147D72]" />
          <p className="text-xs font-medium text-[#102A35]">
            Click to upload <span className="font-normal text-[#5A6B7C]">or drag and drop</span>
          </p>
          <p className="text-[11px] text-[#8292A1]">
            {hint || `Max file size ${maxSizeMB} MB`}
          </p>
        </div>
      )}

      {errorMessage && <p className="text-xs text-[#B42318]">{errorMessage}</p>}
    </div>
  );
}
