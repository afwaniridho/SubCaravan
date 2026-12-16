import { useEffect, useId, useRef } from 'react';
import { t } from '../lib/i18n';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = t('cancel'),
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function handleClose() {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const result = dialog.returnValue;
    dialog.returnValue = '';
    if (result === 'confirm') {
      onConfirm();
    } else {
      onCancel();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="sc-dialog"
      aria-labelledby={titleId}
      aria-describedby={descId}
      onClose={handleClose}
      {...({ closedby: 'closerequest' } as Record<string, string>)}
    >
      <div className="p-5 space-y-3">
        <h1 id={titleId} className="text-base font-semibold tracking-tight">
          {title}
        </h1>
        <p id={descId} className="text-[13px] leading-relaxed text-[var(--sc-muted)]">
          {description}
        </p>
        <form method="dialog" className="flex flex-wrap items-center justify-end gap-2 pt-2">
          <button
            type="submit"
            value="cancel"
            autoFocus
            className="sc-btn sc-btn-hover px-3.5 py-2 text-[13px] font-medium sc-inner bg-[var(--sc-surface-subtle)] text-[var(--sc-text)] cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="submit"
            value="confirm"
            className={`sc-btn sc-btn-hover px-3.5 py-2 text-[13px] font-semibold sc-inner text-white cursor-pointer ${
              destructive ? 'bg-[#D91B42]' : 'bg-[var(--sc-accent)]'
            }`}
          >
            {confirmLabel}
          </button>
        </form>
      </div>
    </dialog>
  );
}
