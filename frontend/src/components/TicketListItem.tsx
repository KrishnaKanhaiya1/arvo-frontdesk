import React from 'react';
import { Lock } from 'lucide-react';
import type { TicketSummary } from '../types/contracts';
import { getPriorityDotColor } from '../lib/utils';
import { SLABadge } from './SLABadge';
import { Avatar } from './Avatar';

interface TicketListItemProps {
  ticket: TicketSummary;
  isSelected: boolean;
  onSelect: () => void;
}

export const TicketListItem: React.FC<TicketListItemProps> = ({ ticket, isSelected, onSelect }) => {
  return (
    <div
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`px-3.5 py-3 border-b border-[var(--border-hairline)] cursor-pointer relative transition-colors ${
        isSelected
          ? 'bg-[var(--bg-selected)]'
          : 'bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
      }`}
    >
      {/* Subtle 2px selection indicator */}
      {isSelected && (
        <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[var(--ink-primary)]" />
      )}

      {/* Row 1: Mono key + 6px severity dot + compact SLA badge */}
      <div className="flex items-center gap-2 mb-1.5">
        <span className="font-mono tabular-nums text-[11.5px] font-medium text-[var(--ink-secondary)]">
          {ticket.ticketKey}
        </span>
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${getPriorityDotColor(ticket.priority)}`}
          aria-label={`Priority ${ticket.priority.toLowerCase()}`}
        />
        <div className="ml-auto shrink-0">
          <SLABadge sla={ticket.sla} size="sm" />
        </div>
      </div>

      {/* Row 2: Subject title */}
      <div className="text-[13.5px] font-medium text-[var(--ink-primary)] leading-[1.35] line-clamp-2 mb-1.5">
        {ticket.subject}
      </div>

      {/* Row 3: Customer · Company + tiny 20px assignee avatar */}
      <div className="flex items-center justify-between gap-2 text-[12px] text-[var(--ink-muted)]">
        <div className="truncate min-w-0">
          <span className="text-[var(--ink-secondary)]">{ticket.customerName}</span>
          <span className="mx-1">·</span>
          <span>{ticket.customerCompany}</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {ticket.hasInternalNotes && (
            <Lock
              className="w-3 h-3 text-[var(--internal-note-accent)]"
              aria-label="Contains internal team notes"
            />
          )}
          {ticket.assigneeName ? (
            <Avatar name={ticket.assigneeName} size="xs" />
          ) : (
            <span className="text-[11px] font-medium text-[var(--ink-muted)]">Unassigned</span>
          )}
        </div>
      </div>
    </div>
  );
};
