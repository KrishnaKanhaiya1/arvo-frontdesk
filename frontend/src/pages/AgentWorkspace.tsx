import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTickets, useResetDemo, useSystemClock, useSetClock } from '../hooks/useTickets';
import { usePersona } from '../hooks/usePersona';
import { TopBar } from '../components/TopBar';
import { LeftRail } from '../components/LeftRail';
import { TicketList } from '../components/TicketList';
import { TicketDetail } from '../components/TicketDetail';
import { InspectorPanel } from '../components/InspectorPanel';
import { CommandPalette } from '../components/CommandPalette';
import { ResetConfirmModal } from '../components/ResetConfirmModal';
import { KeyboardShortcutsLegend } from '../components/KeyboardShortcutsLegend';
import type { TicketSummary } from '../types/contracts';
import { TicketStatus, TicketPriority } from '../types/contracts';
import { getSLAOverallState, formatISTCompact } from '../lib/utils';
import { List, MessageSquare, Info, Clock } from 'lucide-react';

export type QueueFilter =
  | 'all'
  | 'mine'
  | 'unassigned'
  | 'breached'
  | 'waiting'
  | 'resolved';

function getActivePendingMinutes(sla: TicketSummary['sla']): number {
  if (sla.isPaused) return Infinity;
  if (!sla.firstResponse.met) {
    return sla.firstResponse.breached ? -1000 : sla.firstResponse.remainingBusinessMinutes;
  }
  return sla.resolution.breached ? -500 : sla.resolution.remainingBusinessMinutes;
}

function sortBySLAUrgency(tickets: TicketSummary[]): TicketSummary[] {
  return [...tickets].sort((a, b) => {
    const aState = getSLAOverallState(a.sla);
    const bState = getSLAOverallState(b.sla);

    const rank = { breached: 0, 'at-risk': 1, healthy: 2, paused: 3 };
    if (rank[aState] !== rank[bState]) return rank[aState] - rank[bState];

    const aPending = getActivePendingMinutes(a.sla);
    const bPending = getActivePendingMinutes(b.sla);
    if (aPending !== bPending) return aPending - bPending;

    return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
  });
}

export const AgentWorkspace: React.FC = () => {
  const { ticketKey: urlTicketKey } = useParams<{ ticketKey: string }>();
  const navigate = useNavigate();
  const { role, actorId, agentId, setAgentPersona } = usePersona();
  const [selectedTicketKey, setSelectedTicketKey] = useState<string | null>(urlTicketKey || null);

  useEffect(() => {
    if (role === 'customer') {
      if (actorId === 'customer-vikram' || !actorId) {
        setAgentPersona('agent-meera');
      } else {
        navigate('/customer', { replace: true });
      }
    }
  }, [role, actorId, setAgentPersona, navigate]);

  useEffect(() => {
    document.title = selectedTicketKey
      ? `${selectedTicketKey} – Arvo Frontdesk`
      : 'Agent Workspace – Arvo Frontdesk';
  }, [selectedTicketKey]);

  const [activeQueue, setActiveQueue] = useState<QueueFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showClock, setShowClock] = useState(false);

  const [isDesktopWide, setIsDesktopWide] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1360 : true
  );
  const [isInspectorOpen, setIsInspectorOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1360 : false
  );

  const [mobileTab, setMobileTab] = useState<'queue' | 'detail' | 'inspector'>('queue');

  const { data: allTickets = [] } = useTickets();
  const resetDemo = useResetDemo();
  const { data: clock } = useSystemClock();
  const setClock = useSetClock();

  useEffect(() => {
    const onResize = () => {
      const wide = window.innerWidth >= 1360;
      setIsDesktopWide((prev) => {
        if (prev !== wide) {
          setIsInspectorOpen(wide);
        }
        return wide;
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (urlTicketKey && urlTicketKey !== selectedTicketKey) {
      setSelectedTicketKey(urlTicketKey);
      setMobileTab('detail');
    } else if (!urlTicketKey && !selectedTicketKey && allTickets.length > 0) {
      setSelectedTicketKey(allTickets[0].ticketKey);
    }
  }, [urlTicketKey, allTickets, selectedTicketKey]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCommandPalette((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filteredTickets = React.useMemo(() => {
    let tickets = allTickets;

    switch (activeQueue) {
      case 'mine':
        tickets = tickets.filter((t) => t.assigneeId === agentId);
        break;
      case 'unassigned':
        tickets = tickets.filter((t) => !t.assigneeId);
        break;
      case 'breached':
        tickets = tickets.filter((t) => getSLAOverallState(t.sla) === 'breached');
        break;
      case 'waiting':
        tickets = tickets.filter((t) => t.status === TicketStatus.WAITING_ON_CUSTOMER);
        break;
      case 'resolved':
        tickets = tickets.filter(
          (t) => t.status === TicketStatus.RESOLVED || t.status === TicketStatus.CLOSED
        );
        break;
      case 'all':
      default:
        tickets = tickets.filter(
          (t) => t.status !== TicketStatus.RESOLVED && t.status !== TicketStatus.CLOSED
        );
        break;
    }

    if (priorityFilter) {
      tickets = tickets.filter((t) => t.priority === priorityFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      tickets = tickets.filter(
        (t) =>
          t.ticketKey.toLowerCase().includes(q) ||
          t.subject.toLowerCase().includes(q) ||
          t.customerName.toLowerCase().includes(q) ||
          t.customerCompany.toLowerCase().includes(q)
      );
    }

    return sortBySLAUrgency(tickets);
  }, [allTickets, activeQueue, priorityFilter, searchQuery, agentId]);

  const handleSelectTicket = useCallback(
    (key: string) => {
      setSelectedTicketKey(key);
      navigate(`/tickets/${key}`);
      setMobileTab('detail');
    },
    [navigate]
  );

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isTyping =
        target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
      if (isTyping) return;

      if (e.key === 'j' || e.key === 'k') {
        const idx = filteredTickets.findIndex((t) => t.ticketKey === selectedTicketKey);
        let next = idx;
        if (e.key === 'j') next = Math.min(idx + 1, filteredTickets.length - 1);
        if (e.key === 'k') next = Math.max(idx - 1, 0);
        if (filteredTickets[next]) handleSelectTicket(filteredTickets[next].ticketKey);
      }
      if (e.key === '?') setShowShortcuts((s) => !s);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [filteredTickets, selectedTicketKey, handleSelectTicket]);

  const handleConfirmReset = () => {
    resetDemo.mutate(undefined, {
      onSuccess: () => {
        setShowResetModal(false);
      },
    });
  };

  return (
    <div className="flex flex-col h-screen w-full overflow-hidden bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Single 48px TopBar */}
      <TopBar
        onOpenCommandPalette={() => setShowCommandPalette(true)}
        clockOpen={showClock}
        onClockOpenChange={setShowClock}
      />

      {/* Quiet Simulated Clock Strip when override active */}
      {clock?.isSimulated && (
        <div className="bg-[var(--semantic-warning-bg)] border-b border-[var(--semantic-warning-border)] px-4 py-1.5 flex items-center justify-between text-[12px] text-[var(--semantic-warning-fg)] shrink-0">
          <div className="flex items-center gap-2 min-w-0 truncate">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              Simulated clock active:{' '}
              <span className="font-mono tabular-nums font-medium">
                {formatISTCompact(clock.currentTime)}
              </span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setClock.mutate({ simulatedTime: null })}
            disabled={setClock.isPending}
            className="h-6 px-2.5 rounded border border-[var(--semantic-warning-border)] bg-[var(--bg-surface)] text-[11px] font-medium text-[var(--semantic-warning-fg)] hover:opacity-85 cursor-pointer shrink-0"
          >
            Reset to live
          </button>
        </div>
      )}

      {/* Mobile Tab Switcher (<768px only) */}
      <div className="flex md:hidden border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[12px] font-medium shrink-0">
        <button
          type="button"
          onClick={() => setMobileTab('queue')}
          className={`flex-1 py-2.5 flex items-center justify-center gap-1.5 border-b-2 ${
            mobileTab === 'queue'
              ? 'border-[var(--ink-primary)] text-[var(--ink-primary)]'
              : 'border-transparent text-[var(--ink-muted)]'
          }`}
        >
          <List className="w-3.5 h-3.5" /> Queue ({filteredTickets.length})
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('detail')}
          className={`flex-1 py-2.5 flex items-center justify-center gap-1.5 border-b-2 ${
            mobileTab === 'detail'
              ? 'border-[var(--ink-primary)] text-[var(--ink-primary)]'
              : 'border-transparent text-[var(--ink-muted)]'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" /> Thread
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('inspector')}
          className={`flex-1 py-2.5 flex items-center justify-center gap-1.5 border-b-2 ${
            mobileTab === 'inspector'
              ? 'border-[var(--ink-primary)] text-[var(--ink-primary)]'
              : 'border-transparent text-[var(--ink-muted)]'
          }`}
        >
          <Info className="w-3.5 h-3.5" /> Inspector
        </button>
      </div>

      {/* 3-Pane Core + Collapsible Inspector */}
      <div className="flex-1 flex min-h-0 min-w-0 relative overflow-hidden">
        {/* Pane 1: LeftRail (208px on >=1024px) */}
        <div className="hidden lg:flex shrink-0">
          <LeftRail
            activeQueue={activeQueue}
            onQueueChange={setActiveQueue}
            priorityFilter={priorityFilter}
            onPriorityChange={setPriorityFilter}
            tickets={allTickets}
            onShowShortcuts={() => setShowShortcuts(true)}
            onOpenResetModal={() => setShowResetModal(true)}
          />
        </div>

        {/* Pane 2: TicketList (304px) */}
        <div
          className={`w-full md:w-[304px] shrink-0 min-h-0 ${
            mobileTab === 'queue' ? 'flex' : 'hidden md:flex'
          }`}
        >
          <TicketList
            tickets={filteredTickets}
            selectedKey={selectedTicketKey}
            onSelect={handleSelectTicket}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        </div>

        {/* Pane 3: TicketDetail (flex-1 min-w-0) */}
        <div
          className={`flex-1 min-w-0 min-h-0 ${
            mobileTab === 'detail' ? 'flex' : 'hidden md:flex'
          }`}
        >
          <TicketDetail
            ticketKey={selectedTicketKey}
            isInspectorOpen={isInspectorOpen}
            onToggleInspector={() => setIsInspectorOpen((v) => !v)}
          />
        </div>

        {/* Pane 4: InspectorPanel (280px inline >=1360px; non-blocking right drawer <1360px) */}
        {isDesktopWide ? (
          isInspectorOpen && (
            <div className="w-[280px] shrink-0 min-h-0 hidden min-[1360px]:flex">
              <InspectorPanel
                ticketKey={selectedTicketKey}
                onClose={() => setIsInspectorOpen(false)}
              />
            </div>
          )
        ) : (
          isInspectorOpen && (
            <div
              className="hidden md:flex fixed top-12 bottom-0 right-0 z-30 w-[280px] max-w-[90vw] bg-[var(--bg-surface)]"
              style={{ boxShadow: 'var(--elevated-shadow)' }}
            >
              <InspectorPanel
                ticketKey={selectedTicketKey}
                onClose={() => setIsInspectorOpen(false)}
              />
            </div>
          )
        )}

        {/* Mobile Inspector (<768px) */}
        <div
          className={`w-full md:hidden min-h-0 ${
            mobileTab === 'inspector' ? 'flex' : 'hidden'
          }`}
        >
          <InspectorPanel ticketKey={selectedTicketKey} />
        </div>
      </div>

      {/* Dialogs */}
      <CommandPalette
        isOpen={showCommandPalette}
        onClose={() => setShowCommandPalette(false)}
        onOpenClock={() => setShowClock(true)}
        onOpenReset={() => setShowResetModal(true)}
      />

      <ResetConfirmModal
        isOpen={showResetModal}
        onClose={() => setShowResetModal(false)}
        onConfirm={handleConfirmReset}
        isPending={resetDemo.isPending}
      />

      {showShortcuts && <KeyboardShortcutsLegend onClose={() => setShowShortcuts(false)} />}
    </div>
  );
};
