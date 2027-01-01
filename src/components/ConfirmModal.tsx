import React from 'react';
import { X } from 'lucide-react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  destructive = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={onCancel}
    >
      <div
        className="w-full sm:max-w-md bg-white dark:bg-[#121A18] rounded-t-3xl sm:rounded-2xl border border-[#E1E7E4] dark:border-[#202C29] p-6 pb-safe animate-sheet-up sm:animate-modal-in space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <h2
              id="confirm-modal-title"
              className="text-lg font-semibold text-[#111C19] dark:text-[#ECF2F0]"
            >
              {title}
            </h2>
            <p className="text-sm text-[#556660] dark:text-[#8FA39C] leading-relaxed">
              {description}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label={cancelLabel}
            className="min-h-[44px] min-w-[44px] -mt-2 -mr-2 flex items-center justify-center rounded-xl text-[#556660] dark:text-[#8FA39C] hover:bg-[#F0F4F2] dark:hover:bg-[#1A2522] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 min-h-[44px] rounded-xl text-sm font-medium text-[#374843] dark:text-[#C5D4CE] bg-[#F0F4F2] dark:bg-[#1A2522] hover:bg-[#E4ECE9] dark:hover:bg-[#23322E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-5 py-2.5 min-h-[44px] rounded-xl text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              destructive
                ? 'bg-[#DC2626] hover:bg-[#B91C1C]'
                : 'bg-[#0D7A5F] hover:bg-[#0A634D]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
