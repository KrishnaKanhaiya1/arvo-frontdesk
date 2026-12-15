import React, { useState, useRef, useEffect } from 'react';
import {
  useSystemClock,
  useSetClock,
  useRunAutoClose,
  useTickets,
  useAddHoliday,
  useDeleteHoliday,
} from '../hooks/useTickets';
import { usePersona } from '../hooks/usePersona';
import { formatIST, formatISTCompact } from '../lib/utils';
import { Clock, Zap, ShieldCheck, Plus, Trash2 } from 'lucide-react';
import { TicketStatus } from '../types/contracts';

interface DemoClockPopoverProps {
  externalOpen?: boolean;
  onExternalOpenChange?: (open: boolean) => void;
}

export const DemoClockPopover: React.FC<DemoClockPopoverProps> = ({
  externalOpen,
  onExternalOpenChange,
}) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = externalOpen !== undefined ? externalOpen : internalOpen;
  const setIsOpen = (val: boolean) => {
    setInternalOpen(val);
    onExternalOpenChange?.(val);
  };

  const [showAddHoliday, setShowAddHoliday] = useState(false);
  const [newHolidayName, setNewHolidayName] = useState('');
  const [newHolidayDate, setNewHolidayDate] = useState('');
  const [holidayFilter, setHolidayFilter] = useState('');

  const popoverRef = useRef<HTMLDivElement>(null);
  const { data: clock, isLoading } = useSystemClock();
  const { data: tickets = [] } = useTickets();
  const { isLead } = usePersona();
  const setClock = useSetClock();
  const runAutoClose = useRunAutoClose();
  const addHoliday = useAddHoliday();
  const deleteHoliday = useDeleteHoliday();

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

  const handleSetPreset = (iso: string | null) => {
    setClock.mutate({ simulatedTime: iso });
  };

  const handleAdvanceWorkDays = (days: number) => {
    if (!clock?.currentTime) return;
    const current = new Date(clock.currentTime);
    const calendarDays = Math.ceil(days * (7 / 5));
    current.setDate(current.getDate() + calendarDays);
    setClock.mutate({ simulatedTime: current.toISOString() });
  };

  const handleAddHolidaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHolidayName.trim() || !newHolidayDate.trim()) return;
    addHoliday.mutate(
      { name: newHolidayName.trim(), date: newHolidayDate.trim() },
      {
        onSuccess: () => {
          setNewHolidayName('');
          setNewHolidayDate('');
          setShowAddHoliday(false);
        },
      }
    );
  };

  const isSimulated = clock?.isSimulated;
  const isBusinessHours = clock?.isBusinessHours;

  const waitingTickets = tickets.filter((t) => t.status === TicketStatus.WAITING_ON_CUSTOMER);
  const resolvedTickets = tickets.filter((t) => t.status === TicketStatus.RESOLVED);

  return (
    <div className="relative inline-block max-w-[240px]" ref={popoverRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="h-8 px-2.5 text-[12px] font-mono tabular-nums font-medium rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors whitespace-nowrap flex items-center gap-2 cursor-pointer max-w-[240px]"
        aria-expanded={isOpen}
        aria-label="Open simulation clock and holiday controls"
      >
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
            isBusinessHours ? 'bg-[var(--semantic-success-dot)]' : 'bg-[var(--ink-muted)]'
          }`}
        />
        <span className="truncate">
          {isLoading || !clock?.currentTime ? 'Syncing clock…' : formatISTCompact(clock.currentTime)}
        </span>
        {isSimulated && (
          <span className="text-[10px] px-1.5 py-[1px] rounded border border-[var(--semantic-warning-border)] bg-[var(--semantic-warning-bg)] text-[var(--semantic-warning-fg)] font-mono shrink-0">
            SIM
          </span>
        )}
      </button>

      {isOpen && (
        <div
          className="absolute left-0 sm:right-0 sm:left-auto mt-2 w-[360px] max-w-[92vw] bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl z-50 p-4 text-[12px] text-[var(--ink-primary)]"
          style={{ boxShadow: 'var(--elevated-shadow)' }}
        >
          <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border-hairline)] mb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[var(--ink-secondary)]" />
              <span className="font-semibold text-[13px] text-[var(--ink-primary)]">
                Time Simulation Clock
              </span>
            </div>
            <span className="text-[11px] font-mono text-[var(--ink-muted)]">Asia/Kolkata</span>
          </div>

          {/* Current Clock Summary */}
          <div className="mb-3 bg-[var(--bg-canvas)] p-3 rounded-lg border border-[var(--border-hairline)] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                Current Time
              </span>
              <span
                className={`text-[11px] font-medium ${
                  isSimulated
                    ? 'text-[var(--semantic-warning-fg)]'
                    : 'text-[var(--semantic-success-fg)]'
                }`}
              >
                {isSimulated ? 'Simulated' : 'Live'}
              </span>
            </div>
            <div className="font-mono tabular-nums text-[13px] font-medium text-[var(--ink-primary)]">
              {clock?.currentTime ? formatIST(clock.currentTime) : '—'}
            </div>
            <div className="flex items-center justify-between pt-1.5 border-t border-[var(--border-hairline)] text-[11px] text-[var(--ink-muted)]">
              <span>Business window</span>
              <span className="font-mono text-[var(--ink-secondary)]">
                {isBusinessHours ? 'Open (09:30–18:30)' : 'Paused (Off-hours)'}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-[var(--ink-muted)] font-mono tabular-nums">
              <span>Waiting: {waitingTickets.length}</span>
              <span>Reopenable: {resolvedTickets.length}</span>
            </div>
          </div>

          {isLead ? (
            <>
              <div className="mb-3">
                <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-muted)] mb-2">
                  Clock Presets
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSetPreset(null)}
                    disabled={setClock.isPending}
                    className="px-2.5 py-2 border border-[var(--border-hairline)] rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-left transition-colors cursor-pointer"
                  >
                    <div className="font-medium text-[12px] text-[var(--ink-primary)]">
                      Live Real Time
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] font-mono">
                      Clear override
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetPreset('2026-11-20T04:45:00.000Z')}
                    disabled={setClock.isPending}
                    className="px-2.5 py-2 border border-[var(--border-hairline)] rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-left transition-colors cursor-pointer"
                  >
                    <div className="font-medium text-[12px] text-[var(--ink-primary)]">
                      Fri 10:15 IST
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] font-mono">
                      Morning open
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetPreset('2026-11-20T12:00:00.000Z')}
                    disabled={setClock.isPending}
                    className="px-2.5 py-2 border border-[var(--border-hairline)] rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-left transition-colors cursor-pointer"
                  >
                    <div className="font-medium text-[12px] text-[var(--ink-primary)]">
                      Fri 17:30 IST
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] font-mono">
                      Near closing
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetPreset('2026-11-22T04:30:00.000Z')}
                    disabled={setClock.isPending}
                    className="px-2.5 py-2 border border-[var(--border-hairline)] rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-left transition-colors cursor-pointer"
                  >
                    <div className="font-medium text-[12px] text-[var(--ink-primary)]">
                      Sun 10:00 IST
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] font-mono">
                      Weekend pause
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetPreset('2026-11-23T04:30:00.000Z')}
                    disabled={setClock.isPending}
                    className="px-2.5 py-2 border border-[var(--border-hairline)] rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-left transition-colors cursor-pointer"
                  >
                    <div className="font-medium text-[12px] text-[var(--ink-primary)]">
                      Mon 10:00 IST
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] font-mono">
                      Next workday
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAdvanceWorkDays(6)}
                    disabled={setClock.isPending}
                    className="px-2.5 py-2 border border-[var(--border-hairline)] rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-left transition-colors cursor-pointer"
                  >
                    <div className="font-medium text-[12px] text-[var(--ink-primary)]">
                      +6 Work Days
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] font-mono">
                      Expiry test
                    </div>
                  </button>
                </div>
              </div>

              <div className="mb-3 pt-2.5 border-t border-[var(--border-hairline)] space-y-2">
                <button
                  type="button"
                  onClick={() => runAutoClose.mutate()}
                  disabled={runAutoClose.isPending}
                  className="w-full h-9 px-3 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] font-medium rounded-md text-[13px] transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>
                    {runAutoClose.isPending ? 'Running Auto-Close…' : 'Trigger Auto-Close Sweep'}
                  </span>
                </button>
                <div className="flex items-center justify-between text-[11px] font-mono text-[var(--ink-muted)]">
                  <span>Auto-close daemon active</span>
                  <span>*/5 * * * *</span>
                </div>
              </div>
            </>
          ) : (
            <div className="mb-3 p-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[12px] text-[var(--ink-secondary)] flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[var(--ink-muted)] shrink-0 mt-0.5" />
              <div>
                <div className="font-medium text-[var(--ink-primary)]">Read-only clock</div>
                <p className="text-[11px] text-[var(--ink-muted)] mt-0.5 leading-relaxed">
                  Clock overrides and auto-close triggers require Support Lead permissions.
                </p>
              </div>
            </div>
          )}

          {/* Holiday Calendar */}
          <div className="border-t border-[var(--border-hairline)] pt-2.5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                Holidays ({clock?.holidays?.length || 0})
              </span>
              {isLead && (
                <button
                  type="button"
                  onClick={() => setShowAddHoliday((v) => !v)}
                  className="flex items-center gap-1 text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>{showAddHoliday ? 'Cancel' : 'Add'}</span>
                </button>
              )}
            </div>

            {showAddHoliday && isLead && (
              <form
                onSubmit={handleAddHolidaySubmit}
                className="mb-2 p-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-lg space-y-2"
              >
                <input
                  type="text"
                  placeholder="Holiday name"
                  value={newHolidayName}
                  onChange={(e) => setNewHolidayName(e.target.value)}
                  className="w-full h-8 px-2.5 text-[12px] border border-[var(--border-hairline)] rounded-md bg-[var(--bg-surface)] text-[var(--ink-primary)] placeholder-[var(--ink-muted)] focus:outline-none focus:border-[var(--border-strong)]"
                />
                <div className="flex gap-1.5">
                  <input
                    type="date"
                    value={newHolidayDate}
                    onChange={(e) => setNewHolidayDate(e.target.value)}
                    className="flex-1 h-8 px-2 text-[12px] border border-[var(--border-hairline)] rounded-md bg-[var(--bg-surface)] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--border-strong)] font-mono"
                  />
                  <button
                    type="submit"
                    disabled={addHoliday.isPending || !newHolidayName.trim() || !newHolidayDate.trim()}
                    className="h-8 px-3 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] text-[12px] font-medium rounded-md cursor-pointer disabled:opacity-40"
                  >
                    Save
                  </button>
                </div>
              </form>
            )}

            {clock?.holidays && clock.holidays.length > 5 && !showAddHoliday && (
              <input
                type="text"
                placeholder="Filter holidays…"
                value={holidayFilter}
                onChange={(e) => setHolidayFilter(e.target.value)}
                className="w-full h-7 px-2 mb-1.5 text-[11px] border border-[var(--border-hairline)] rounded-md bg-[var(--bg-canvas)] text-[var(--ink-primary)] placeholder-[var(--ink-muted)] focus:outline-none focus:border-[var(--border-strong)] font-mono"
              />
            )}

            {clock?.holidays && clock.holidays.length > 0 ? (
              <div className="max-h-32 overflow-y-auto space-y-0.5 pr-1 font-mono tabular-nums text-[11px] slim-scrollbar">
                {clock.holidays
                  .filter(
                    (h) =>
                      !holidayFilter.trim() ||
                      h.name.toLowerCase().includes(holidayFilter.toLowerCase()) ||
                      h.date.includes(holidayFilter)
                  )
                  .map((h, i) => (
                    <div
                      key={h.id || i}
                      className="flex items-center justify-between py-1 px-1.5 rounded hover:bg-[var(--bg-subtle)] group transition-colors"
                    >
                      <span className="text-[var(--ink-primary)] truncate max-w-[180px]">
                        {h.name}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[var(--ink-muted)]">{h.date}</span>
                        {isLead && h.id && (
                          <button
                            type="button"
                            onClick={() => deleteHoliday.mutate(h.id!)}
                            disabled={deleteHoliday.isPending}
                            className="opacity-0 group-hover:opacity-100 text-[var(--semantic-critical-fg)] p-0.5 cursor-pointer"
                            aria-label={`Delete ${h.name}`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="text-[11px] text-[var(--ink-muted)] py-1">
                No holidays configured.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
