import React from 'react';
import {
  Inbox,
  UserCheck,
  UserX,
  AlertOctagon,
  Clock,
  CheckCircle2,
  RotateCcw,
  HelpCircle,
} from 'lucide-react';
import { useDashboard, useResetDemo } from '../hooks/useTickets';
import { usePersona } from '../hooks/usePersona';
import { TicketStatus, TicketPriority } from '../types/contracts';
import { getSLAOverallState } from '../lib/utils';
import type { TicketSummary } from '../types/contracts';
import type { QueueFilter } from '../pages/AgentWorkspace';

interface LeftRailProps {
  activeQueue: QueueFilter;
  onQueueChange: (q: QueueFilter) => void;
  priorityFilter: TicketPriority | null;
  onPriorityChange: (p: TicketPriority | null) => void;
  tickets: TicketSummary[];
  onShowShortcuts: () => void;
  onOpenResetModal?: () => void;
}

export const LeftRail: React.FC<LeftRailProps> = ({
  activeQueue,
  onQueueChange,
  priorityFilter,
  onPriorityChange,
  tickets,
  onShowShortcuts,
  onOpenResetModal,
}) => {
  const { agentId, isLead } = usePersona();
  const { data: stats } = useDashboard();
  const resetDemo = useResetDemo();

  const activeTickets = tickets.filter(
    (t) => t.status !== TicketStatus.RESOLVED && t.status !== TicketStatus.CLOSED
  );

  const counts = {
    all: activeTickets.length,
    mine: activeTickets.filter((t) => t.assigneeId === agentId).length,
    unassigned: activeTickets.filter((t) => !t.assigneeId).length,
    breached: activeTickets.filter((t) => getSLAOverallState(t.sla) === 'breached').length,
    waiting: activeTickets.filter((t) => t.status === TicketStatus.WAITING_ON_CUSTOMER).length,
    resolved: tickets.filter(
      (t) => t.status === TicketStatus.RESOLVED || t.status === TicketStatus.CLOSED
    ).length,
  };

  const priorityCounts = {
    [TicketPriority.CRITICAL]: activeTickets.filter((t) => t.priority === TicketPriority.CRITICAL).length,
    [TicketPriority.MEDIUM]: activeTickets.filter((t) => t.priority === TicketPriority.MEDIUM).length,
    [TicketPriority.LOW]: activeTickets.filter((t) => t.priority === TicketPriority.LOW).length,
  };

  const slaPercent = stats ? Math.round(stats.slaCompliancePercent) : 100;
  const complianceFillClass =
    slaPercent >= 90
      ? 'bg-[var(--semantic-success-dot)]'
      : slaPercent >= 75
      ? 'bg-[var(--semantic-warning-dot)]'
      : 'bg-[var(--semantic-critical-dot)]';

  const queues: { key: QueueFilter; label: string; count: number; icon: React.ElementType }[] = [
    { key: 'all', label: 'All Active', count: counts.all, icon: Inbox },
    { key: 'mine', label: 'My Tickets', count: counts.mine, icon: UserCheck },
    { key: 'unassigned', label: 'Unassigned', count: counts.unassigned, icon: UserX },
    { key: 'breached', label: 'Breached', count: counts.breached, icon: AlertOctagon },
    { key: 'waiting', label: 'Waiting on Customer', count: counts.waiting, icon: Clock },
    { key: 'resolved', label: 'Resolved & Closed', count: counts.resolved, icon: CheckCircle2 },
  ];

  const priorities = [
    {
      value: TicketPriority.CRITICAL,
      label: 'Critical',
      count: priorityCounts[TicketPriority.CRITICAL],
      dot: 'bg-[var(--semantic-critical-dot)]',
    },
    {
      value: TicketPriority.MEDIUM,
      label: 'Medium',
      count: priorityCounts[TicketPriority.MEDIUM],
      dot: 'bg-[var(--semantic-warning-dot)]',
    },
    {
      value: TicketPriority.LOW,
      label: 'Low',
      count: priorityCounts[TicketPriority.LOW],
      dot: 'bg-[var(--semantic-success-dot)]',
    },
  ];

  return (
    <aside className="w-[208px] shrink-0 flex flex-col bg-[var(--bg-canvas)] border-r border-[var(--border-hairline)] overflow-y-auto select-none">
      {/* Compact SLA Health Micro-Card */}
      <div className="px-3 pt-3 pb-2">
        <div className="px-2.5 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-medium text-[var(--ink-secondary)]">SLA Compliance</span>
            <span className="font-mono tabular-nums font-medium text-[var(--ink-primary)]">
              {stats ? `${slaPercent}%` : '—'}
            </span>
          </div>
          <div className="w-full h-[3px] rounded-full bg-[var(--bg-subtle)] overflow-hidden mt-2">
            <div
              className={`h-full rounded-full transition-all duration-300 ${complianceFillClass}`}
              style={{ width: `${stats ? slaPercent : 0}%` }}
            />
          </div>
        </div>
      </div>

      {/* Queues Section */}
      <div className="px-2.5 py-2">
        <div className="px-2 mb-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-muted)]">
          Queues
        </div>
        <nav className="flex flex-col gap-0.5">
          {queues.map(({ key, label, count, icon: Icon }) => {
            const isActive = activeQueue === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onQueueChange(key)}
                className={`h-8 px-2.5 rounded-md text-[13px] font-medium transition-colors flex items-center justify-between gap-2 text-left cursor-pointer ${
                  isActive
                    ? 'bg-[var(--bg-selected)] text-[var(--ink-primary)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      key === 'breached' && count > 0
                        ? 'text-[var(--semantic-critical-fg)]'
                        : isActive
                        ? 'text-[var(--ink-primary)]'
                        : 'text-[var(--ink-muted)]'
                    }`}
                  />
                  <span className="truncate">{label}</span>
                </div>
                <span className="font-mono tabular-nums text-[12px] text-[var(--ink-muted)] shrink-0">
                  {count}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Severity Section */}
      <div className="px-2.5 py-2 border-t border-[var(--border-hairline)]">
        <div className="flex items-center justify-between px-2 mb-1.5">
          <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-muted)]">
            Severity
          </span>
          {priorityFilter && (
            <button
              type="button"
              onClick={() => onPriorityChange(null)}
              className="text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex flex-col gap-0.5">
          {priorities.map(({ value, label, count, dot }) => {
            const isSelected = priorityFilter === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => onPriorityChange(isSelected ? null : value)}
                className={`h-8 px-2.5 rounded-md text-[13px] font-medium transition-colors flex items-center justify-between gap-2 text-left cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--bg-selected)] text-[var(--ink-primary)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot}`} />
                  <span className="truncate">{label}</span>
                </div>
                <span className="font-mono tabular-nums text-[12px] text-[var(--ink-muted)] shrink-0">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1" />

      {/* Pinned Footer */}
      <div className="p-2.5 border-t border-[var(--border-hairline)] flex flex-col gap-0.5">
        {isLead && (
          <button
            type="button"
            onClick={() => {
              if (onOpenResetModal) onOpenResetModal();
              else resetDemo.mutate();
            }}
            disabled={resetDemo.isPending}
            className="h-8 px-2.5 rounded-md text-[12px] font-medium text-[var(--ink-secondary)] hover:text-[var(--semantic-critical-fg)] hover:bg-[var(--bg-subtle)] transition-colors flex items-center gap-2 text-left cursor-pointer"
          >
            <RotateCcw className={`w-3.5 h-3.5 shrink-0 ${resetDemo.isPending ? 'animate-spin' : ''}`} />
            <span className="truncate">
              {resetDemo.isPending ? 'Resetting…' : 'Reset Demo Data'}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onShowShortcuts}
          className="h-8 px-2.5 rounded-md text-[12px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors flex items-center justify-between cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <HelpCircle className="w-3.5 h-3.5 shrink-0 text-[var(--ink-muted)]" />
            <span>Shortcuts</span>
          </div>
          <kbd className="font-mono text-[11px] text-[var(--ink-muted)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded px-1.5 py-0.2 leading-none">
            ?
          </kbd>
        </button>
      </div>
    </aside>
  );
};
