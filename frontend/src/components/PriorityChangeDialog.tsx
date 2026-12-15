import React, { useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { useChangePriority } from '../hooks/useTickets';
import { usePersona } from '../hooks/usePersona';
import { TicketPriority, SLA_TARGETS } from '../types/contracts';
import type { TicketDetail } from '../types/contracts';
import { getPriorityColors, formatMinutes } from '../lib/utils';

interface PriorityChangeDialogProps {
  ticket: TicketDetail;
  onClose: () => void;
}

export const PriorityChangeDialog: React.FC<PriorityChangeDialogProps> = ({
  ticket,
  onClose,
}) => {
  const { agentId } = usePersona();
  const changePriority = useChangePriority(ticket.ticketKey);
  const [selected, setSelected] = useState<TicketPriority>(ticket.priority);

  const priorities = [
    { value: TicketPriority.CRITICAL, label: 'Critical' },
    { value: TicketPriority.MEDIUM, label: 'Medium' },
    { value: TicketPriority.LOW, label: 'Low' },
  ];

  const currentTargets = SLA_TARGETS[ticket.priority];
  const newTargets = SLA_TARGETS[selected];
  const isChanged = selected !== ticket.priority;

  const handleConfirm = () => {
    if (!agentId || !isChanged) return;
    changePriority.mutate(
      { agentId, newPriority: selected, version: ticket.version },
      { onSuccess: onClose }
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="bg-[var(--bg-surface)] text-[var(--ink-primary)] border border-[var(--border-hairline)] rounded-xl w-full max-w-[460px] p-6 space-y-4"
        style={{ boxShadow: 'var(--elevated-shadow)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-semibold text-[var(--ink-primary)]">
            Change Ticket Priority
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 hover:bg-[var(--bg-subtle)] rounded-md transition-colors text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-start gap-2.5 p-3 bg-[var(--semantic-warning-bg)] border border-[var(--semantic-warning-border)] rounded-lg text-[var(--semantic-warning-fg)]">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="text-[12px] leading-relaxed">
            <div className="font-medium">Elapsed SLA time is preserved</div>
            <div className="opacity-90 mt-0.5">
              Changing priority recalculates targets from existing elapsed business minutes.
            </div>
          </div>
        </div>

        <div>
          <div className="text-[12px] font-medium text-[var(--ink-secondary)] mb-2">
            Target priority
          </div>
          <div className="grid grid-cols-3 gap-2">
            {priorities.map(({ value, label }) => {
              const active = selected === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setSelected(value)}
                  className={`py-2 px-3 rounded-lg border text-[13px] font-medium transition-colors cursor-pointer ${
                    active
                      ? getPriorityColors(value)
                      : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div>{label}</div>
                  {value === ticket.priority && (
                    <div className="text-[11px] opacity-70 font-normal">Current</div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {isChanged && (
          <div className="bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-lg p-3">
            <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-muted)] mb-2">
              SLA Target Comparison
            </div>
            <div className="grid grid-cols-2 gap-3 text-[12px]">
              <div>
                <div className="text-[var(--ink-muted)] mb-1">Current ({ticket.priority})</div>
                <div className="font-mono tabular-nums text-[var(--ink-secondary)]">
                  <div>FR: {formatMinutes(currentTargets.firstResponseMinutes)}</div>
                  <div>RES: {formatMinutes(currentTargets.resolutionMinutes)}</div>
                </div>
              </div>
              <div>
                <div className="text-[var(--ink-primary)] mb-1 font-medium">New ({selected})</div>
                <div className="font-mono tabular-nums text-[var(--ink-primary)] font-medium">
                  <div>FR: {formatMinutes(newTargets.firstResponseMinutes)}</div>
                  <div>RES: {formatMinutes(newTargets.resolutionMinutes)}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-hairline)]">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-3.5 text-[13px] font-medium text-[var(--ink-secondary)] border border-[var(--border-hairline)] rounded-md hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!isChanged || changePriority.isPending}
            className="h-9 px-4 text-[13px] font-medium bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] rounded-md transition-colors disabled:opacity-40 cursor-pointer"
          >
            {changePriority.isPending ? 'Updating…' : 'Confirm Change'}
          </button>
        </div>
      </div>
    </div>
  );
};
