import React, { useState } from 'react';
import { Lock, Check, Copy, X } from 'lucide-react';
import { useAuditLog, useChangeStatus, useTicket } from '../hooks/useTickets';
import { usePersona } from '../hooks/usePersona';
import {
  formatIST,
  formatMinutes,
  getStatusColors,
  getStatusLabel,
  getPriorityColors,
  getPriorityLabel,
} from '../lib/utils';
import { TicketStatus } from '../types/contracts';
import { Avatar } from './Avatar';
import { PriorityChangeDialog } from './PriorityChangeDialog';

interface InspectorPanelProps {
  ticketKey: string | null;
  onClose?: () => void;
}

type InspectorTab = 'overview' | 'sla' | 'audit';

function SLAProgressBar({
  elapsed,
  target,
  breached,
  met,
}: {
  elapsed: number;
  target: number;
  breached: boolean;
  met: boolean;
}) {
  const pct = target > 0 ? Math.min((elapsed / target) * 100, 100) : 0;
  const barColor = met
    ? 'bg-[var(--semantic-success-dot)]'
    : breached
    ? 'bg-[var(--semantic-critical-dot)]'
    : pct > 80
    ? 'bg-[var(--semantic-warning-dot)]'
    : 'bg-[var(--ink-primary)]';

  return (
    <div className="w-full h-[3px] bg-[var(--bg-subtle)] rounded-full overflow-hidden mt-2">
      <div
        className={`h-full rounded-full transition-all duration-300 ${barColor}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({ ticketKey, onClose }) => {
  const [activeTab, setActiveTab] = useState<InspectorTab>('overview');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showPriorityDialog, setShowPriorityDialog] = useState(false);

  const { data: ticket } = useTicket(ticketKey);
  const { data: auditLog = [] } = useAuditLog(ticketKey);
  const { agentId, isLead } = usePersona();
  const changeStatus = useChangeStatus(ticketKey || '');

  if (!ticketKey || !ticket) {
    return (
      <aside className="w-full h-full bg-[var(--bg-surface)] border-l border-[var(--border-hairline)] flex flex-col items-center justify-center p-6 text-center text-[var(--ink-muted)] text-[12px]">
        Select a ticket to inspect properties, SLA metrics, and audit history.
      </aside>
    );
  }

  const { sla } = ticket;
  const isClosed =
    ticket.status === TicketStatus.RESOLVED || ticket.status === TicketStatus.CLOSED;

  const handleStatusChange = (status: TicketStatus) => {
    if (!agentId) return;
    changeStatus.mutate({ agentId, newStatus: status, version: ticket.version });
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <aside className="w-full h-full flex flex-col bg-[var(--bg-surface)] border-l border-[var(--border-hairline)] overflow-hidden">
      {/* 3-Tab Underline Bar */}
      <div className="flex items-center border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] shrink-0 px-2">
        {(['overview', 'sla', 'audit'] as InspectorTab[]).map((tab) => {
          const isActive = activeTab === tab;
          const label =
            tab === 'overview'
              ? 'Overview'
              : tab === 'sla'
              ? 'SLA'
              : `Audit (${auditLog.length})`;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 text-[13px] font-medium border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'border-[var(--ink-primary)] text-[var(--ink-primary)]'
                  : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {label}
            </button>
          );
        })}

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 ml-1 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
            aria-label="Close inspector"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-5 slim-scrollbar">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-muted)] mb-3">
              Properties
            </div>

            <dl className="grid grid-cols-[88px_1fr] gap-y-3 gap-x-2 text-[13px] items-center">
              <dt className="text-[12px] text-[var(--ink-muted)]">Status</dt>
              <dd>
                <span
                  className={`inline-flex items-center text-[12px] font-medium px-2 py-0.5 rounded-md border ${getStatusColors(
                    ticket.status
                  )}`}
                >
                  {getStatusLabel(ticket.status)}
                </span>
              </dd>

              <dt className="text-[12px] text-[var(--ink-muted)]">Priority</dt>
              <dd>
                <button
                  type="button"
                  onClick={() => setShowPriorityDialog(true)}
                  className={`inline-flex items-center text-[12px] font-medium px-2 py-0.5 rounded-md border cursor-pointer hover:opacity-80 ${getPriorityColors(
                    ticket.priority
                  )}`}
                >
                  {getPriorityLabel(ticket.priority)}
                </button>
              </dd>

              <dt className="text-[12px] text-[var(--ink-muted)]">Assignee</dt>
              <dd className="min-w-0">
                {ticket.assigneeName ? (
                  <div className="flex items-center gap-2 min-w-0">
                    <Avatar name={ticket.assigneeName} size="xs" />
                    <span className="truncate text-[13px] font-medium text-[var(--ink-primary)]">
                      {ticket.assigneeName}
                    </span>
                  </div>
                ) : (
                  <span className="text-[12px] text-[var(--ink-muted)]">Unassigned</span>
                )}
              </dd>

              <dt className="text-[12px] text-[var(--ink-muted)]">Customer</dt>
              <dd className="min-w-0">
                <div className="truncate text-[13px] font-medium text-[var(--ink-primary)]">
                  {ticket.customerName}
                </div>
                <div className="truncate text-[12px] text-[var(--ink-muted)]">
                  {ticket.customerCompany}
                </div>
              </dd>

              <dt className="text-[12px] text-[var(--ink-muted)]">Created</dt>
              <dd className="font-mono tabular-nums text-[12px] text-[var(--ink-secondary)]">
                {formatIST(ticket.createdAt)}
              </dd>

              <dt className="text-[12px] text-[var(--ink-muted)]">Updated</dt>
              <dd className="font-mono tabular-nums text-[12px] text-[var(--ink-secondary)]">
                {formatIST(ticket.updatedAt)}
              </dd>

              {ticket.resolvedAt && (
                <>
                  <dt className="text-[12px] text-[var(--ink-muted)]">Resolved</dt>
                  <dd className="font-mono tabular-nums text-[12px] text-[var(--semantic-success-fg)]">
                    {formatIST(ticket.resolvedAt)}
                  </dd>
                </>
              )}

              <dt className="text-[12px] text-[var(--ink-muted)]">CAS Version</dt>
              <dd className="font-mono tabular-nums text-[12px] text-[var(--ink-secondary)]">
                v{ticket.version}
              </dd>

              {ticket.linkedFromTicketKey && (
                <>
                  <dt className="text-[12px] text-[var(--ink-muted)]">Follow-up</dt>
                  <dd className="font-mono text-[12px] text-[var(--ink-primary)]">
                    from {ticket.linkedFromTicketKey}
                  </dd>
                </>
              )}
            </dl>
          </div>

          {!isClosed && Boolean(ticket.assigneeId) && (ticket.assigneeId === agentId || isLead) && (
            <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2">
              <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-muted)] mb-2">
                Lifecycle Actions
              </div>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => handleStatusChange(TicketStatus.WAITING_ON_CUSTOMER)}
                  disabled={
                    changeStatus.isPending || ticket.status === TicketStatus.WAITING_ON_CUSTOMER
                  }
                  className="h-8 px-3 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[13px] font-medium text-[var(--ink-primary)] transition-colors cursor-pointer disabled:opacity-40 text-left"
                >
                  Wait on Customer (Pause SLA)
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusChange(TicketStatus.RESOLVED)}
                  disabled={changeStatus.isPending}
                  className="h-8 px-3 rounded-md bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] text-[13px] font-medium transition-colors cursor-pointer disabled:opacity-40 text-left"
                >
                  Mark as Resolved
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: SLA Metrics */}
      {activeTab === 'sla' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 slim-scrollbar">
          {/* First Response */}
          <div className="p-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-medium text-[var(--ink-primary)]">First Response</span>
              <span
                className={`font-mono tabular-nums font-medium ${
                  sla.firstResponse.met
                    ? 'text-[var(--semantic-success-fg)]'
                    : sla.firstResponse.breached
                    ? 'text-[var(--semantic-critical-fg)]'
                    : 'text-[var(--ink-secondary)]'
                }`}
              >
                {sla.firstResponse.met
                  ? 'Met'
                  : sla.firstResponse.breached
                  ? 'Breached'
                  : `${formatMinutes(sla.firstResponse.remainingBusinessMinutes)} left`}
              </span>
            </div>
            <SLAProgressBar
              elapsed={sla.firstResponse.elapsedBusinessMinutes}
              target={sla.firstResponse.targetMinutes}
              breached={sla.firstResponse.breached}
              met={sla.firstResponse.met}
            />
            <div className="mt-2.5 grid grid-cols-2 gap-y-1 text-[12px] font-mono tabular-nums text-[var(--ink-muted)]">
              <span>Target: {formatMinutes(sla.firstResponse.targetMinutes)}</span>
              <span className="text-right">
                Elapsed: {formatMinutes(sla.firstResponse.elapsedBusinessMinutes)}
              </span>
            </div>
            <div className="mt-2 pt-2 border-t border-[var(--border-hairline)] flex justify-between text-[11px] font-mono tabular-nums text-[var(--ink-muted)]">
              <span>Deadline</span>
              <span className="text-[var(--ink-secondary)]">
                {sla.firstResponse.deadlineIST ? formatIST(sla.firstResponse.deadlineIST) : '—'}
              </span>
            </div>
          </div>

          {/* Resolution */}
          <div className="p-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-medium text-[var(--ink-primary)]">Resolution</span>
              <span
                className={`font-mono tabular-nums font-medium ${
                  sla.resolution.met
                    ? 'text-[var(--semantic-success-fg)]'
                    : sla.resolution.breached
                    ? 'text-[var(--semantic-critical-fg)]'
                    : 'text-[var(--ink-secondary)]'
                }`}
              >
                {sla.resolution.met
                  ? 'Met'
                  : sla.resolution.breached
                  ? 'Breached'
                  : `${formatMinutes(sla.resolution.remainingBusinessMinutes)} left`}
              </span>
            </div>
            <SLAProgressBar
              elapsed={sla.resolution.elapsedBusinessMinutes}
              target={sla.resolution.targetMinutes}
              breached={sla.resolution.breached}
              met={sla.resolution.met}
            />
            <div className="mt-2.5 grid grid-cols-2 gap-y-1 text-[12px] font-mono tabular-nums text-[var(--ink-muted)]">
              <span>Target: {formatMinutes(sla.resolution.targetMinutes)}</span>
              <span className="text-right">
                Elapsed: {formatMinutes(sla.resolution.elapsedBusinessMinutes)}
              </span>
            </div>
            <div className="mt-2 pt-2 border-t border-[var(--border-hairline)] flex justify-between text-[11px] font-mono tabular-nums text-[var(--ink-muted)]">
              <span>Deadline</span>
              <span className="text-[var(--ink-secondary)]">
                {sla.resolution.deadlineIST ? formatIST(sla.resolution.deadlineIST) : '—'}
              </span>
            </div>
          </div>

          {/* Pause & Working Schedule Details */}
          <div className="p-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2 text-[12px]">
            <div className="flex justify-between gap-2">
              <span className="text-[var(--ink-muted)]">Paused wait time</span>
              <span className="font-mono tabular-nums text-[var(--ink-primary)]">
                {formatMinutes(sla.totalPausedMinutes)}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[var(--ink-muted)]">Clock state</span>
              <span className="text-[var(--ink-primary)] font-medium">
                {sla.isPaused
                  ? sla.pauseReason === 'waiting_on_customer'
                    ? 'Paused (Customer)'
                    : 'Paused (Off-hours)'
                  : 'Active'}
              </span>
            </div>
            <div className="flex justify-between gap-2 pt-2 border-t border-[var(--border-hairline)]">
              <span className="text-[var(--ink-muted)]">Schedule</span>
              <span className="font-mono tabular-nums text-[11px] text-[var(--ink-secondary)]">
                09:30–18:30 Mon–Fri IST
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Audit (INC-0318) */}
      {activeTab === 'audit' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 slim-scrollbar">
            {auditLog.length === 0 ? (
              <div className="h-32 flex items-center justify-center text-center text-[12px] text-[var(--ink-muted)]">
                No audit events recorded for this ticket.
              </div>
            ) : (
            <div className="relative pl-4 border-l border-[var(--border-hairline)] space-y-4">
              {auditLog.map((entry) => {
                const hasMetadata = entry.metadata && Object.keys(entry.metadata).length > 0;
                return (
                  <div key={entry.id} className="relative space-y-1.5">
                    <span className="absolute -left-[20.5px] top-1 w-2 h-2 rounded-full bg-[var(--border-strong)] border-2 border-[var(--bg-surface)]" />

                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12.5px] font-medium text-[var(--ink-primary)]">
                          {entry.action
                            .toLowerCase()
                            .replace(/_/g, ' ')
                            .replace(/\b\w/g, (c) => c.toUpperCase())}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(entry.createdAt, `iso-${entry.id}`)}
                        className="inline-flex items-center gap-1 text-[11px] font-mono tabular-nums text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                        aria-label="Copy event timestamp"
                      >
                        {copiedId === `iso-${entry.id}` ? (
                          <Check className="w-2.5 h-2.5 text-[var(--semantic-success-fg)]" />
                        ) : (
                          <Copy className="w-2.5 h-2.5" />
                        )}
                        <span>{formatIST(entry.createdAt)}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5 text-[12px] text-[var(--ink-secondary)]">
                      <Avatar name={entry.actorName} size="xs" />
                      <span>{entry.actorName}</span>
                      <span className="text-[11px] text-[var(--ink-muted)] font-mono">
                        · {entry.actorType}
                      </span>
                    </div>

                    {hasMetadata && (
                      <div className="p-2 rounded-md bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[11px] font-mono tabular-nums text-[var(--ink-secondary)] space-y-0.5 overflow-x-auto">
                        {Object.entries(entry.metadata).map(([k, v]) => (
                          <div key={k} className="flex justify-between gap-2">
                            <span className="text-[var(--ink-muted)]">{k}</span>
                            <span className="truncate max-w-[150px] text-[var(--ink-primary)]">
                              {JSON.stringify(v)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            )}
          </div>

          <div className="p-3 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] shrink-0">
            <div className="flex items-center gap-2 text-[12px] text-[var(--ink-muted)]">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>Immutable · DB Trigger Protected</span>
            </div>
          </div>
        </div>
      )}

      {showPriorityDialog && (
        <PriorityChangeDialog ticket={ticket} onClose={() => setShowPriorityDialog(false)} />
      )}
    </aside>
  );
};
