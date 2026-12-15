import React, { useState, useRef, useEffect } from 'react';
import type { SLAState } from '../types/contracts';
import { formatMinutes, formatISTCompact } from '../lib/utils';
import { SLABadge } from './SLABadge';

interface SLABreakdownPopoverProps {
  sla: SLAState;
}

export const SLABreakdownPopover: React.FC<SLABreakdownPopoverProps> = ({ sla }) => {
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="relative inline-block" ref={popoverRef}>
      <SLABadge sla={sla} size="md" onClick={() => setIsOpen((v) => !v)} />

      {isOpen && (
        <div
          className="absolute left-0 mt-2 w-[312px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl z-50 p-4 text-[12px] text-[var(--ink-primary)]"
          style={{ boxShadow: 'var(--popover-shadow)' }}
        >
          <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border-hairline)] mb-3">
            <span className="font-semibold text-[13px] text-[var(--ink-primary)]">
              SLA Breakdown
            </span>
            <span className="text-[11px] font-mono tabular-nums text-[var(--ink-muted)]">
              09:30–18:30 IST
            </span>
          </div>

          <div className="space-y-2.5 mb-3">
            <div className="bg-[var(--bg-canvas)] p-2.5 rounded-lg border border-[var(--border-hairline)]">
              <div className="flex justify-between items-center mb-1.5">
                <span className="font-medium text-[var(--ink-primary)]">First Response</span>
                <span
                  className={`text-[11px] font-mono px-1.5 py-0.5 rounded border ${
                    sla.firstResponse.met
                      ? 'bg-[var(--semantic-success-bg)] text-[var(--semantic-success-fg)] border-[var(--semantic-success-border)]'
                      : sla.firstResponse.breached
                      ? 'bg-[var(--semantic-critical-bg)] text-[var(--semantic-critical-fg)] border-[var(--semantic-critical-border)]'
                      : 'bg-[var(--semantic-info-bg)] text-[var(--semantic-info-fg)] border-[var(--semantic-info-border)]'
                  }`}
                >
                  {sla.firstResponse.met
                    ? 'Met'
                    : sla.firstResponse.breached
                    ? 'Breached'
                    : 'Active'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-y-1 gap-x-2 text-[11px] font-mono tabular-nums text-[var(--ink-secondary)]">
                <div>Target: {formatMinutes(sla.firstResponse.targetMinutes)}</div>
                <div>Elapsed: {formatMinutes(sla.firstResponse.elapsedBusinessMinutes)}</div>
                <div>Remaining: {formatMinutes(sla.firstResponse.remainingBusinessMinutes)}</div>
                <div className="truncate">
                  Due:{' '}
                  {sla.firstResponse.deadlineIST
                    ? formatISTCompact(sla.firstResponse.deadlineIST)
                    : '—'}
                </div>
              </div>
            </div>

            <div className="bg-[var(--bg-canvas)] p-2.5 rounded-lg border border-[var(--border-hairline)]">
              <div className="flex justify-between items-center mb-1.5">
                <span className="font-medium text-[var(--ink-primary)]">Resolution</span>
                <span
                  className={`text-[11px] font-mono px-1.5 py-0.5 rounded border ${
                    sla.resolution.met
                      ? 'bg-[var(--semantic-success-bg)] text-[var(--semantic-success-fg)] border-[var(--semantic-success-border)]'
                      : sla.resolution.breached
                      ? 'bg-[var(--semantic-critical-bg)] text-[var(--semantic-critical-fg)] border-[var(--semantic-critical-border)]'
                      : 'bg-[var(--semantic-info-bg)] text-[var(--semantic-info-fg)] border-[var(--semantic-info-border)]'
                  }`}
                >
                  {sla.resolution.met
                    ? 'Resolved'
                    : sla.resolution.breached
                    ? 'Breached'
                    : 'Active'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-y-1 gap-x-2 text-[11px] font-mono tabular-nums text-[var(--ink-secondary)]">
                <div>Target: {formatMinutes(sla.resolution.targetMinutes)}</div>
                <div>Elapsed: {formatMinutes(sla.resolution.elapsedBusinessMinutes)}</div>
                <div>Remaining: {formatMinutes(sla.resolution.remainingBusinessMinutes)}</div>
                <div className="truncate">
                  Due:{' '}
                  {sla.resolution.deadlineIST
                    ? formatISTCompact(sla.resolution.deadlineIST)
                    : '—'}
                </div>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-[var(--ink-muted)] flex flex-col gap-1 border-t border-[var(--border-hairline)] pt-2.5">
            <div className="flex justify-between gap-2">
              <span>Clock status</span>
              <span className="font-medium text-[var(--ink-primary)]">
                {sla.isPaused
                  ? sla.pauseReason === 'waiting_on_customer'
                    ? 'Paused · Waiting on customer'
                    : 'Paused · Off-hours'
                  : 'Running'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span>Paused total</span>
              <span className="font-mono tabular-nums text-[var(--ink-secondary)]">
                {formatMinutes(sla.totalPausedMinutes)}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span>Business window</span>
              <span
                className={
                  sla.isBusinessHours
                    ? 'text-[var(--semantic-success-fg)] font-medium'
                    : 'text-[var(--ink-secondary)]'
                }
              >
                {sla.isBusinessHours ? 'Mon–Fri Open' : 'Closed / Holiday'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
