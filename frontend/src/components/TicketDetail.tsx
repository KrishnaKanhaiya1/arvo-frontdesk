import React, { useState, useRef, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  ChevronDown,
  Lock,
  Inbox,
  Save,
  Loader2,
  AlertTriangle,
  PanelRight,
  UserCheck,
  Check,
} from 'lucide-react';
import {
  useTicket,
  useInternalNotes,
  useClaimTicket,
  useSendReply,
  useAddNote,
  useChangeStatus,
} from '../hooks/useTickets';
import { usePersona } from '../hooks/usePersona';
import {
  getStatusColors,
  getPriorityColors,
  getPriorityLabel,
  getStatusLabel,
  formatIST,
  formatISTDateOnly,
  formatTimeAgo,
} from '../lib/utils';
import { MessageType, TicketStatus } from '../types/contracts';
import type { TicketMessage, InternalNote } from '../types/contracts';
import { Avatar } from './Avatar';
import { SLABreakdownPopover } from './SLABreakdownPopover';
import { PriorityChangeDialog } from './PriorityChangeDialog';
import { ConflictModal } from './ConflictModal';

interface TicketDetailProps {
  ticketKey: string | null;
  isInspectorOpen?: boolean;
  onToggleInspector?: () => void;
}

type ComposerTab = 'reply' | 'note';
type ReplyAction = 'send' | 'send_wait' | 'send_resolve';

type TimelineItem =
  | { kind: 'message'; item: TicketMessage }
  | { kind: 'note'; item: InternalNote };

function mergeTimeline(messages: TicketMessage[], notes: InternalNote[]): TimelineItem[] {
  const items: TimelineItem[] = [
    ...messages.map((m) => ({ kind: 'message' as const, item: m })),
    ...notes.map((n) => ({ kind: 'note' as const, item: n })),
  ];
  items.sort((a, b) => new Date(a.item.createdAt).getTime() - new Date(b.item.createdAt).getTime());
  return items;
}

export const TicketDetail: React.FC<TicketDetailProps> = ({
  ticketKey,
  isInspectorOpen,
  onToggleInspector,
}) => {
  const qc = useQueryClient();
  const { agentId, agentName } = usePersona();
  const { data: ticket, isLoading, isError } = useTicket(ticketKey);
  const { data: notes = [] } = useInternalNotes(ticketKey);
  const claimTicket = useClaimTicket(ticketKey || '');
  const sendReply = useSendReply(ticketKey || '');
  const addNote = useAddNote(ticketKey || '');
  const changeStatus = useChangeStatus(ticketKey || '');

  const [composerTab, setComposerTab] = useState<ComposerTab>('reply');
  const [replyText, setReplyText] = useState('');
  const [noteText, setNoteText] = useState('');
  const [showReplyDropdown, setShowReplyDropdown] = useState(false);
  const [showPriorityDialog, setShowPriorityDialog] = useState(false);
  const [showConflictModal, setShowConflictModal] = useState(false);
  const [showTakeoverModal, setShowTakeoverModal] = useState(false);
  const timelineRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ticketKey) {
      const savedReply = localStorage.getItem(`arvo_draft_reply_${ticketKey}`) || '';
      const savedNote = localStorage.getItem(`arvo_draft_note_${ticketKey}`) || '';
      setReplyText(savedReply);
      setNoteText(savedNote);
    }
  }, [ticketKey]);

  const handleReplyChange = (val: string) => {
    setReplyText(val);
    if (ticketKey) {
      if (val.trim()) {
        localStorage.setItem(`arvo_draft_reply_${ticketKey}`, val);
      } else {
        localStorage.removeItem(`arvo_draft_reply_${ticketKey}`);
      }
    }
  };

  const handleNoteChange = (val: string) => {
    setNoteText(val);
    if (ticketKey) {
      if (val.trim()) {
        localStorage.setItem(`arvo_draft_note_${ticketKey}`, val);
      } else {
        localStorage.removeItem(`arvo_draft_note_${ticketKey}`);
      }
    }
  };

  useEffect(() => {
    if (timelineRef.current) {
      timelineRef.current.scrollTop = timelineRef.current.scrollHeight;
    }
  }, [ticket?.messages?.length, notes?.length, composerTab]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowReplyDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isTyping =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable;
      if (isTyping) return;
      if (e.key === 'r' || e.key === 'R') setComposerTab('reply');
      if (e.key === 'n' || e.key === 'N') setComposerTab('note');
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  if (!ticketKey) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[var(--bg-surface)] text-[var(--ink-muted)] text-[13px]">
        <div className="text-center p-6 max-w-xs">
          <div className="w-10 h-10 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-lg flex items-center justify-center mx-auto mb-3 text-[var(--ink-muted)]">
            <Inbox className="w-5 h-5" />
          </div>
          <p className="font-medium text-[var(--ink-primary)]">Select a ticket</p>
          <p className="text-[12px] mt-1 text-[var(--ink-muted)]">
            Use J and K keys to move through the queue.
          </p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[var(--bg-surface)] text-[var(--ink-muted)]">
        <div className="flex items-center gap-2 text-[13px]">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading ticket…</span>
        </div>
      </div>
    );
  }

  if (!ticket || isError) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[var(--bg-canvas)] p-6">
        <div className="max-w-md w-full text-center bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-8">
          <h3 className="text-[15px] font-semibold text-[var(--ink-primary)] mb-1">
            Ticket not found or restricted
          </h3>
          <p className="text-[13px] text-[var(--ink-muted)] mb-5 leading-relaxed">
            Ticket <span className="font-mono">{ticketKey}</span> could not be loaded or is outside
            your current role permissions.
          </p>
          <a
            href="/"
            className="inline-flex items-center justify-center h-8 px-3.5 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] rounded-md text-[13px] font-medium transition-colors"
          >
            Return to Queue
          </a>
        </div>
      </div>
    );
  }

  const isUnassigned = !ticket.assigneeId;
  const isAssignedToMe = ticket.assigneeId === agentId;
  const isAssignedToOther = Boolean(ticket.assigneeId && ticket.assigneeId !== agentId);
  const isClosed =
    ticket.status === TicketStatus.RESOLVED || ticket.status === TicketStatus.CLOSED;

  const handleClaim = () => {
    if (!agentId) return;
    claimTicket.mutate(
      { agentId, version: ticket.version },
      {
        onError: (err: any) => {
          if (err?.status === 409 || err?.code === 'VERSION_MISMATCH' || err?.code === 'CONFLICT') {
            setShowConflictModal(true);
          }
        },
      }
    );
  };

  const handleResolveTicket = () => {
    if (!agentId) return;
    changeStatus.mutate(
      { agentId, newStatus: TicketStatus.RESOLVED, version: ticket.version },
      {
        onError: (err: any) => {
          if (err?.status === 409 || err?.code === 'VERSION_MISMATCH' || err?.code === 'CONFLICT') {
            setShowConflictModal(true);
          }
        },
      }
    );
  };

  const handleTakeOver = () => {
    if (!agentId || !ticket) return;
    setShowTakeoverModal(false);
    claimTicket.mutate(
      { agentId, version: ticket.version, allowTakeover: true },
      {
        onError: (err: any) => {
          if (err?.status === 409 || err?.code === 'VERSION_MISMATCH' || err?.code === 'CONFLICT') {
            setShowConflictModal(true);
          }
        },
      }
    );
  };

  const handleSendReply = (action: ReplyAction) => {
    if (!replyText.trim() || !agentId) return;
    const newStatus =
      action === 'send_wait'
        ? ('WAITING_ON_CUSTOMER' as const)
        : action === 'send_resolve'
        ? ('RESOLVED' as const)
        : undefined;
    sendReply.mutate(
      { agentId, content: replyText.trim(), newStatus, version: ticket.version },
      {
        onSuccess: () => {
          setReplyText('');
          if (ticketKey) localStorage.removeItem(`arvo_draft_reply_${ticketKey}`);
          setShowReplyDropdown(false);
        },
        onError: (err: any) => {
          if (err?.status === 409 || err?.code === 'VERSION_MISMATCH' || err?.code === 'CONFLICT') {
            setShowConflictModal(true);
          }
        },
      }
    );
  };

  const handleAddNote = () => {
    if (!noteText.trim() || !agentId) return;
    addNote.mutate(
      { agentId, content: noteText.trim() },
      {
        onSuccess: () => {
          setNoteText('');
          if (ticketKey) localStorage.removeItem(`arvo_draft_note_${ticketKey}`);
        },
      }
    );
  };

  const timeline = mergeTimeline(ticket.messages, notes);

  return (
    <div className="flex-1 min-w-0 flex flex-col h-full overflow-hidden bg-[var(--bg-surface)]">
      {/* Clean Sticky Ticket Header */}
      <header className="px-6 py-4 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] shrink-0">
        {/* Top meta line */}
        <div className="flex items-center gap-2 flex-wrap mb-2">
          <span className="font-mono tabular-nums text-[12px] font-medium text-[var(--ink-secondary)]">
            {ticket.ticketKey}
          </span>
          <span className="text-[var(--ink-muted)]">·</span>
          <span
            className={`text-[12px] font-medium px-2 py-0.5 rounded-md border ${getStatusColors(
              ticket.status
            )}`}
          >
            {getStatusLabel(ticket.status)}
          </span>
          <button
            type="button"
            onClick={() => setShowPriorityDialog(true)}
            className={`text-[12px] font-medium px-2 py-0.5 rounded-md border cursor-pointer hover:opacity-80 transition-opacity ${getPriorityColors(
              ticket.priority
            )}`}
          >
            {getPriorityLabel(ticket.priority)}
          </button>
          <SLABreakdownPopover sla={ticket.sla} />
        </div>

        {/* Subject + Single Contextual Action + Inspector Toggle */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="text-[17px] font-semibold tracking-[-0.015em] leading-[1.35] text-[var(--ink-primary)] line-clamp-2 break-words">
              {ticket.subject}
            </h1>
            <div className="mt-1.5 flex items-center gap-1.5 text-[12px] text-[var(--ink-muted)] flex-wrap">
              <span className="font-medium text-[var(--ink-secondary)]">{ticket.customerName}</span>
              <span>·</span>
              <span>{ticket.customerCompany}</span>
              <span>·</span>
              <span className="font-mono tabular-nums">
                Opened {formatISTDateOnly(ticket.createdAt)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isUnassigned && !isClosed && (
              <button
                type="button"
                onClick={handleClaim}
                disabled={claimTicket.isPending}
                className="h-8 px-3 rounded-md bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] text-[13px] font-medium transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>{claimTicket.isPending ? 'Claiming…' : 'Claim Ticket'}</span>
              </button>
            )}

            {isAssignedToMe && !isClosed && (
              <button
                type="button"
                onClick={handleResolveTicket}
                disabled={changeStatus.isPending}
                className="h-8 px-3 rounded-md bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] text-[13px] font-medium transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{changeStatus.isPending ? 'Resolving…' : 'Resolve'}</span>
              </button>
            )}

            {isAssignedToOther && !isClosed && (
              <>
                <span className="h-8 px-2.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[12px] font-medium text-[var(--ink-secondary)] inline-flex items-center whitespace-nowrap">
                  Assigned to {ticket.assigneeName?.split(' ')[0]}
                </span>
                {composerTab === 'note' && (
                  <button
                    type="button"
                    onClick={() => setShowTakeoverModal(true)}
                    disabled={claimTicket.isPending}
                    className="h-8 px-2.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[12px] font-medium text-[var(--ink-primary)] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Take Over
                  </button>
                )}
              </>
            )}

            {onToggleInspector && (
              <button
                type="button"
                onClick={onToggleInspector}
                className={`h-8 px-2.5 rounded-md border text-[12px] font-medium transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  isInspectorOpen
                    ? 'border-[var(--border-strong)] bg-[var(--bg-selected)] text-[var(--ink-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--ink-secondary)]'
                }`}
                aria-expanded={isInspectorOpen}
                aria-label="Toggle ticket inspector"
              >
                <PanelRight className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Inspector</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Editorial Conversation Stream */}
      <div
        ref={timelineRef}
        className="flex-1 overflow-y-auto slim-scrollbar px-6 py-5 space-y-4 bg-[var(--bg-surface)]"
      >
        {timeline.map((entry) => {
          if (entry.kind === 'note') {
            const note = entry.item;
            return (
              <div
                key={note.id}
                className="rounded-lg bg-[var(--internal-note-bg)] border border-[var(--internal-note-border)] border-l-[3px] border-l-[var(--internal-note-accent)] p-4"
              >
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <Lock className="w-[13px] h-[13px] text-[var(--semantic-warning-fg)] shrink-0" />
                  <span className="text-[12px] font-medium text-[var(--semantic-warning-fg)]">
                    Internal Note · Hidden from customer
                  </span>
                  <span
                    className="ml-auto font-mono tabular-nums text-[12px] text-[var(--ink-muted)]"
                    title={formatIST(note.createdAt)}
                  >
                    {note.authorName} · {formatTimeAgo(note.createdAt)}
                  </span>
                </div>
                <p className="text-[14px] leading-[1.6] text-[var(--ink-primary)] whitespace-pre-wrap">
                  {note.content}
                </p>
              </div>
            );
          }

          const msg = entry.item;

          if (msg.type === MessageType.SYSTEM) {
            return (
              <div key={msg.id} className="flex items-center gap-3 my-2">
                <div className="flex-1 h-px bg-[var(--border-hairline)]" />
                <span className="text-[12px] font-mono tabular-nums text-[var(--ink-muted)] shrink-0">
                  {msg.content} · {formatIST(msg.createdAt)}
                </span>
                <div className="flex-1 h-px bg-[var(--border-hairline)]" />
              </div>
            );
          }

          if (msg.type === MessageType.CUSTOMER) {
            return (
              <div
                key={msg.id}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Avatar name={msg.senderName} size="sm" />
                  <span className="text-[13px] font-medium text-[var(--ink-primary)]">
                    {msg.senderName}
                  </span>
                  <span className="text-[12px] text-[var(--ink-muted)]">Customer</span>
                  <span
                    className="ml-auto font-mono tabular-nums text-[12px] text-[var(--ink-muted)]"
                    title={formatIST(msg.createdAt)}
                  >
                    {formatTimeAgo(msg.createdAt)}
                  </span>
                </div>
                <p className="text-[14px] leading-[1.6] text-[var(--ink-primary)] whitespace-pre-wrap">
                  {msg.content}
                </p>
              </div>
            );
          }

          return (
            <div
              key={msg.id}
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <Avatar name={msg.senderName} size="sm" />
                <span className="text-[13px] font-medium text-[var(--ink-primary)]">
                  {msg.senderName}
                </span>
                <span className="text-[11px] font-medium text-[var(--ink-secondary)] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] px-1.5 py-0.5 rounded">
                  Agent
                </span>
                <span
                  className="ml-auto font-mono tabular-nums text-[12px] text-[var(--ink-muted)]"
                  title={formatIST(msg.createdAt)}
                >
                  {formatTimeAgo(msg.createdAt)}
                </span>
              </div>
              <p className="text-[14px] leading-[1.6] text-[var(--ink-primary)] whitespace-pre-wrap">
                {msg.content}
              </p>
            </div>
          );
        })}
      </div>

      {/* Dual-Mode Anti-Leak Composer (INC-0304) */}
      {!isClosed && (
        <div
          className={`shrink-0 border-t transition-colors ${
            composerTab === 'note'
              ? 'bg-[var(--internal-note-bg)] border-[var(--internal-note-border)]'
              : 'bg-[var(--bg-surface)] border-[var(--border-hairline)]'
          }`}
        >
          {/* Segmented Mode Toggle Header */}
          <div className="px-4 pt-3 pb-2 flex items-center justify-between gap-2">
            <div className="inline-flex items-center p-0.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
              <button
                type="button"
                onClick={() => setComposerTab('reply')}
                className={`px-3 py-1 rounded-md text-[12px] font-medium transition-colors cursor-pointer ${
                  composerTab === 'reply'
                    ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-2xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                Public Reply <span className="font-mono text-[11px] opacity-60 ml-1">(R)</span>
              </button>
              <button
                type="button"
                onClick={() => setComposerTab('note')}
                className={`px-3 py-1 rounded-md text-[12px] font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                  composerTab === 'note'
                    ? 'bg-[var(--bg-surface)] text-[var(--semantic-warning-fg)] shadow-2xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Lock className="w-3 h-3" />
                <span>
                  Internal Note <span className="font-mono text-[11px] opacity-60 ml-0.5">(N)</span>
                </span>
              </button>
            </div>

            {composerTab === 'note' && (
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--semantic-warning-fg)]">
                <Lock className="w-3 h-3" />
                <span>Visible to Arvo staff only</span>
              </span>
            )}
          </div>

          {composerTab === 'reply' ? (
            <div className="px-4 pb-4">
              {!isAssignedToMe ? (
                <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-[13px] text-[var(--ink-secondary)] leading-relaxed">
                    {isUnassigned
                      ? 'This ticket is unassigned — claim it to reply to the customer, or switch to Internal Note.'
                      : `Owned by ${ticket.assigneeName} — take over this ticket to reply to the customer, or switch to Internal Note.`}
                  </p>
                  {isUnassigned ? (
                    <button
                      type="button"
                      onClick={handleClaim}
                      disabled={claimTicket.isPending}
                      className="h-8 px-3 rounded-md bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] text-[13px] font-medium transition-colors shrink-0 cursor-pointer"
                    >
                      {claimTicket.isPending ? 'Claiming…' : 'Claim Ticket'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowTakeoverModal(true)}
                      disabled={claimTicket.isPending}
                      className="h-8 px-3 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--ink-primary)] text-[13px] font-medium transition-colors shrink-0 cursor-pointer"
                    >
                      {claimTicket.isPending ? 'Taking Over…' : 'Take Over Ticket'}
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <textarea
                    value={replyText}
                    onChange={(e) => handleReplyChange(e.target.value)}
                    onKeyDown={(e) => {
                      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && replyText.trim()) {
                        e.preventDefault();
                        handleSendReply('send');
                      }
                    }}
                    placeholder="Write a reply to the customer…"
                    rows={3}
                    className="w-full text-[14px] leading-[1.6] border border-[var(--border-hairline)] rounded-lg px-3.5 py-2.5 bg-[var(--bg-canvas)] text-[var(--ink-primary)] placeholder-[var(--ink-muted)] resize-none focus:outline-none focus:border-[var(--border-strong)] transition-colors"
                  />
                  <div className="flex items-center justify-between mt-2.5">
                    <div>
                      {replyText.trim() && (
                        <span className="inline-flex items-center gap-1 text-[12px] font-mono text-[var(--ink-muted)]">
                          <Save className="w-3 h-3" /> Draft saved
                        </span>
                      )}
                    </div>
                    <div className="relative" ref={dropdownRef}>
                      <div className="inline-flex rounded-md overflow-hidden">
                        <button
                          type="button"
                          onClick={() => handleSendReply('send')}
                          disabled={!replyText.trim() || sendReply.isPending}
                          className="h-8 px-3.5 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-40 text-[var(--accent-primary-fg)] text-[13px] font-medium transition-colors cursor-pointer"
                        >
                          {sendReply.isPending ? 'Sending…' : 'Send Reply'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowReplyDropdown((s) => !s)}
                          disabled={!replyText.trim() || sendReply.isPending}
                          className="h-8 px-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-40 text-[var(--accent-primary-fg)] border-l border-white/15 dark:border-black/15 transition-colors cursor-pointer"
                          aria-label="More send options"
                        >
                          <ChevronDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {showReplyDropdown && (
                        <div
                          className="absolute right-0 bottom-full mb-1.5 w-60 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-1 z-20"
                          style={{ boxShadow: 'var(--popover-shadow)' }}
                        >
                          <button
                            type="button"
                            onClick={() => handleSendReply('send_wait')}
                            className="w-full text-left px-3 py-2 text-[13px] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] rounded-md cursor-pointer"
                          >
                            Send &amp; mark Waiting on Customer
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSendReply('send_resolve')}
                            className="w-full text-left px-3 py-2 text-[13px] text-[var(--semantic-success-fg)] hover:bg-[var(--semantic-success-bg)] rounded-md cursor-pointer mt-0.5"
                          >
                            Send &amp; mark Resolved
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="px-4 pb-4">
              <textarea
                value={noteText}
                onChange={(e) => handleNoteChange(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && noteText.trim()) {
                    e.preventDefault();
                    handleAddNote();
                  }
                }}
                placeholder="Write an internal note for Arvo staff only…"
                rows={3}
                className="w-full text-[14px] leading-[1.6] border border-[var(--internal-note-border)] rounded-lg px-3.5 py-2.5 bg-[var(--bg-surface)] text-[var(--ink-primary)] placeholder-[var(--ink-muted)] resize-none focus:outline-none focus:border-[var(--internal-note-accent)] transition-colors"
              />
              <div className="flex items-center justify-between mt-2.5">
                <div>
                  {noteText.trim() && (
                    <span className="inline-flex items-center gap-1 text-[12px] font-mono text-[var(--ink-muted)]">
                      <Save className="w-3 h-3" /> Draft saved
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleAddNote}
                  disabled={!noteText.trim() || addNote.isPending}
                  className="h-8 px-3.5 bg-[var(--internal-note-accent)] hover:opacity-90 text-white text-[13px] font-medium rounded-md disabled:opacity-55 transition-opacity cursor-pointer"
                >
                  {addNote.isPending ? 'Adding…' : 'Add Internal Note'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Takeover Confirmation Modal (INC-0291) */}
      {showTakeoverModal && ticket && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
          onClick={() => setShowTakeoverModal(false)}
        >
          <div
            className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl max-w-md w-full p-6 space-y-4"
            style={{ boxShadow: 'var(--elevated-shadow)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-[var(--semantic-warning-bg)] border border-[var(--semantic-warning-border)] flex items-center justify-center text-[var(--semantic-warning-fg)] shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-[15px] font-semibold text-[var(--ink-primary)]">
                  Take over ticket ownership?
                </h3>
                <p className="text-[12px] text-[var(--ink-muted)] font-mono truncate mt-0.5">
                  {ticket.ticketKey} · {ticket.subject}
                </p>
              </div>
            </div>

            <p className="text-[13px] text-[var(--ink-secondary)] leading-relaxed">
              This ticket is currently assigned to{' '}
              <span className="font-medium text-[var(--ink-primary)]">
                {ticket.assigneeName || 'another agent'}
              </span>
              . Taking over reassigns ownership to{' '}
              <span className="font-medium text-[var(--ink-primary)]">{agentName || 'you'}</span>,
              increments the CAS version guard, and records an immutable audit event.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-hairline)]">
              <button
                type="button"
                onClick={() => setShowTakeoverModal(false)}
                className="h-9 px-3.5 border border-[var(--border-hairline)] rounded-md text-[13px] font-medium hover:bg-[var(--bg-subtle)] text-[var(--ink-secondary)] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleTakeOver}
                disabled={claimTicket.isPending}
                className="h-9 px-3.5 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] rounded-md text-[13px] font-medium transition-colors cursor-pointer disabled:opacity-50"
              >
                {claimTicket.isPending ? 'Reassigning…' : 'Confirm Takeover'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showPriorityDialog && (
        <PriorityChangeDialog ticket={ticket} onClose={() => setShowPriorityDialog(false)} />
      )}

      <ConflictModal
        isOpen={showConflictModal}
        onClose={() => setShowConflictModal(false)}
        onRefresh={() => {
          qc.invalidateQueries({ queryKey: ['ticket', ticketKey] });
          setShowConflictModal(false);
        }}
        onDiscard={() => {
          setReplyText('');
          if (ticketKey) localStorage.removeItem(`arvo_draft_reply_${ticketKey}`);
          setShowConflictModal(false);
        }}
        ticketKey={ticket.ticketKey}
        cachedVersion={ticket.version}
        draftContent={replyText}
      />
    </div>
  );
};
