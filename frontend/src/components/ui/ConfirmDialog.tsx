import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary' | 'secondary';
  isLoading?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  isLoading = false,
}: ConfirmDialogProps) {
  const Icon =
    variant === 'danger' ? AlertTriangle : variant === 'secondary' ? CheckCircle2 : Info;
  const iconWrap =
    variant === 'danger'
      ? 'bg-[#FEF3F2] text-[#B42318] border-[#FECDCA]'
      : variant === 'secondary'
        ? 'bg-[#E8F4F2] text-[#147D72] border-[#147D72]/25'
        : 'bg-[#102A35]/8 text-[#102A35] border-[#102A35]/20';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            {cancelLabel}
          </Button>
          <Button variant={variant} onClick={onConfirm} isLoading={isLoading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-3.5">
        <div
          className={`h-10 w-10 rounded-lg border shrink-0 flex items-center justify-center ${iconWrap}`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <p className="text-sm text-[#243447] leading-relaxed pt-1">{description}</p>
      </div>
    </Modal>
  );
}
