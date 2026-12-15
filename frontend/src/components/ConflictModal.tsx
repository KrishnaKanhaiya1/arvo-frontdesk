import React from 'react';
import { RefreshCw, Trash2, X, ShieldAlert } from 'lucide-react';

interface ConflictModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRefresh: () => void;
  onDiscard: () => void;
  ticketKey: string;
  cachedVersion?: number;
  draftContent: string;
}

export const ConflictModal: React.FC<ConflictModalProps> = ({
  isOpen,
  onClose,
  onRefresh,
  onDiscard,
  ticketKey,
  cachedVersion,
  draftContent,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl overflow-hidden flex flex-col"
        style={{ boxShadow: 'var(--elevated-shadow)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--semantic-warning-bg)] border border-[var(--semantic-warning-border)] text-[var(--semantic-warning-fg)] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-[14px] font-semibold text-[var(--ink-primary)]">
                Concurrency conflict (HTTP 409)
              </h3>
              <p className="text-[12px] text-[var(--ink-muted)] font-mono tabular-nums">
                CAS Version Lock · {ticketKey}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-[13px] text-[var(--ink-secondary)] leading-relaxed">
            Another agent updated this ticket concurrently. The server rejected this mutation to
            prevent overwriting newer state
            {cachedVersion !== undefined && (
              <span className="font-mono text-[12px] ml-1 text-[var(--ink-primary)]">
                (local v{cachedVersion} &lt; server v{cachedVersion + 1})
              </span>
            )}
            .
          </p>

          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 space-y-1.5">
            <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-muted)]">
              Preserved unsent draft
            </div>
            {draftContent ? (
              <p className="text-[13px] text-[var(--ink-primary)] line-clamp-3 leading-relaxed">
                {draftContent}
              </p>
            ) : (
              <p className="text-[12px] text-[var(--ink-muted)]">No unsent draft text.</p>
            )}
          </div>
        </div>

        <div className="bg-[var(--bg-canvas)] border-t border-[var(--border-hairline)] px-6 py-3.5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onDiscard}
            className="h-9 px-3 text-[13px] font-medium text-[var(--semantic-critical-fg)] hover:bg-[var(--semantic-critical-bg)] rounded-md transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Discard Draft</span>
          </button>

          <button
            type="button"
            onClick={onRefresh}
            className="h-9 px-3.5 text-[13px] font-medium text-[var(--accent-primary-fg)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-md transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh &amp; Review</span>
          </button>
        </div>
      </div>
    </div>
  );
};
