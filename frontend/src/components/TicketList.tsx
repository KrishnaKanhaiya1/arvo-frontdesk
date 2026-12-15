import React from 'react';
import { Search, ArrowUpDown, Inbox, Download } from 'lucide-react';
import type { TicketSummary } from '../types/contracts';
import { TicketListItem } from './TicketListItem';

interface TicketListProps {
  tickets: TicketSummary[];
  selectedKey: string | null;
  onSelect: (key: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const TicketList: React.FC<TicketListProps> = ({
  tickets,
  selectedKey,
  onSelect,
  searchQuery,
  onSearchChange,
}) => {
  const handleExportCSV = () => {
    if (tickets.length === 0) return;
    const headers = [
      'Ticket Key',
      'Subject',
      'Priority',
      'Status',
      'Customer Name',
      'Customer Company',
      'Assignee',
      'Created At',
      'First Response Breached',
      'First Response Deadline',
      'Resolution Breached',
      'Resolution Deadline',
    ];
    const sanitizeCell = (val: string) => {
      let str = (val || '').replace(/"/g, '""');
      if (/^[=+\-@]/.test(str)) str = "'" + str;
      return `"${str}"`;
    };

    const rows = tickets.map((t) => [
      sanitizeCell(t.ticketKey),
      sanitizeCell(t.subject || ''),
      sanitizeCell(t.priority),
      sanitizeCell(t.status),
      sanitizeCell(t.customerName || ''),
      sanitizeCell(t.customerCompany || ''),
      sanitizeCell(t.assigneeName || 'Unassigned'),
      sanitizeCell(t.createdAt),
      t.sla?.firstResponse?.breached ? 'YES' : 'NO',
      sanitizeCell(t.sla?.firstResponse?.deadlineIST || ''),
      t.sla?.resolution?.breached ? 'YES' : 'NO',
      sanitizeCell(t.sla?.resolution?.deadlineIST || ''),
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `arvo_queue_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full h-full flex flex-col bg-[var(--bg-surface)] border-r border-[var(--border-hairline)] overflow-hidden">
      {/* Sticky Search & Sort Header */}
      <div className="p-2.5 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] shrink-0 space-y-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--ink-muted)] pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter tickets, customers, keys…"
            className="h-8 w-full pl-8 pr-3 text-[13px] border border-[var(--border-hairline)] rounded-md bg-[var(--bg-canvas)] text-[var(--ink-primary)] placeholder-[var(--ink-muted)] focus:outline-none focus:border-[var(--border-strong)] transition-colors"
          />
        </div>

        <div className="px-0.5 flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
          <div className="flex items-center gap-1.5">
            <ArrowUpDown className="w-3 h-3" />
            <span>SLA urgency</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono tabular-nums">{tickets.length} items</span>
            <button
              type="button"
              onClick={handleExportCSV}
              disabled={tickets.length === 0}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer disabled:opacity-40"
              aria-label="Export queue as CSV"
            >
              <Download className="w-2.5 h-2.5" />
              <span>CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Queue Items */}
      <div className="flex-1 overflow-y-auto slim-scrollbar bg-[var(--bg-surface)]">
        {tickets.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-44 text-[12px] text-[var(--ink-muted)] gap-2 p-4 text-center">
            <Inbox className="w-5 h-5 opacity-60" />
            <span>No tickets match this filter.</span>
          </div>
        ) : (
          tickets.map((ticket) => (
            <TicketListItem
              key={ticket.ticketKey}
              ticket={ticket}
              isSelected={ticket.ticketKey === selectedKey}
              onSelect={() => onSelect(ticket.ticketKey)}
            />
          ))
        )}
      </div>
    </div>
  );
};
