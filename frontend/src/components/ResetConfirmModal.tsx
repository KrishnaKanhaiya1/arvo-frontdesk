import React from 'react';
import { RotateCcw } from 'lucide-react';

interface ResetConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isPending: boolean;
}

export const ResetConfirmModal: React.FC<ResetConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isPending,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-6 space-y-4"
        style={{ boxShadow: 'var(--elevated-shadow)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[var(--semantic-critical-bg)] text-[var(--semantic-critical-fg)] border border-[var(--semantic-critical-border)] flex items-center justify-center shrink-0">
            <RotateCcw className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-[15px] font-semibold text-[var(--ink-primary)]">
              Reset canonical demo data?
            </h3>
            <p className="text-[13px] text-[var(--ink-secondary)] mt-1 leading-relaxed">
              Restores ARV-101 through ARV-108, resets simulated time, and clears temporary test
              records while preserving PostgreSQL audit triggers.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border-hairline)]">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="h-9 px-3.5 rounded-md border border-[var(--border-hairline)] text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className="h-9 px-3.5 rounded-md text-[13px] font-medium bg-[var(--semantic-critical-dot)] hover:opacity-90 text-white transition-opacity flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isPending ? 'animate-spin' : ''}`} />
            <span>{isPending ? 'Restoring…' : 'Confirm Reset'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
