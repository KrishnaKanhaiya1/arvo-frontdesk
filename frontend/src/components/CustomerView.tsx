import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Link2,
  X,
  Send,
  Sun,
  Moon,
  ArrowLeft,
  LogOut,
  Save,
  Building2,
  Loader2,
  Plus,
} from 'lucide-react';
import {
  useCustomerTickets,
  useCustomerTicket,
  useCustomerReply,
  useCustomerReopen,
  useCreateTicket,
} from '../hooks/useTickets';
import { usePersona } from '../hooks/usePersona';
import { useTheme } from '../hooks/useTheme';
import { NewTicketDialog } from './NewTicketDialog';
import {
  getStatusColors,
  getStatusLabel,
  getPriorityColors,
  getPriorityLabel,
  formatIST,
  formatTimeAgo,
} from '../lib/utils';
import { TicketStatus, TicketPriority, MessageType } from '../types/contracts';
import type { TicketSummary } from '../types/contracts';
import { Avatar } from './Avatar';
import { BrandMark } from './BrandMark';
import { SLABadge } from './SLABadge';

export const CustomerView: React.FC = () => {
  const { ticketKey: urlTicketKey } = useParams<{ ticketKey: string }>();
  const navigate = useNavigate();
  const {
    customerId: currentCustomerId,
    customerName,
    customerCompany,
    customerInitials,
    role,
    logout,
  } = usePersona();
  const { theme, toggleTheme } = useTheme();

  React.useEffect(() => {
    if (role && role !== 'customer') {
      navigate('/tickets');
    }
  }, [role, navigate]);

  const activeCustomerId = currentCustomerId || '';

  const [selectedKey, setSelectedKey] = useState<string | null>(urlTicketKey || null);
  const [replyText, setReplyText] = useState('');
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);

  const [showFollowUpModal, setShowFollowUpModal] = useState(false);
  const [followUpSubject, setFollowUpSubject] = useState('');
  const [followUpDescription, setFollowUpDescription] = useState('');

  const { data: tickets = [], isLoading: listLoading } = useCustomerTickets(activeCustomerId);
  const { data: ticket, isLoading: detailLoading, isError: detailError } =
    useCustomerTicket(selectedKey);
  const customerReply = useCustomerReply(selectedKey || '');
  const customerReopen = useCustomerReopen(selectedKey || '');
  const createTicket = useCreateTicket();

  React.useEffect(() => {
    if (!selectedKey && tickets.length > 0) {
      setSelectedKey(tickets[0].ticketKey);
      navigate(`/customer/tickets/${tickets[0].ticketKey}`, { replace: true });
    }
  }, [tickets, selectedKey, navigate]);

  React.useEffect(() => {
    document.title = selectedKey
      ? `${selectedKey} – Support Portal`
      : 'Support Portal – Arvo Frontdesk';
  }, [selectedKey]);

  React.useEffect(() => {
    if (selectedKey) {
      const saved = localStorage.getItem(`arvo_cust_draft_${selectedKey}`) || '';
      setReplyText(saved);
    }
  }, [selectedKey]);

  const handleReplyChange = (val: string) => {
    setReplyText(val);
    if (selectedKey) {
      if (val.trim()) {
        localStorage.setItem(`arvo_cust_draft_${selectedKey}`, val);
      } else {
        localStorage.removeItem(`arvo_cust_draft_${selectedKey}`);
      }
    }
  };

  const handleSelectTicket = (key: string) => {
    setSelectedKey(key);
    navigate(`/customer/tickets/${key}`);
  };

  const isResolved = ticket?.status === TicketStatus.RESOLVED;
  const isClosed = ticket?.status === TicketStatus.CLOSED;

  const handleSendReply = () => {
    if (!replyText.trim()) return;
    customerReply.mutate(
      { customerId: activeCustomerId, content: replyText.trim(), reopen: isResolved },
      {
        onSuccess: () => {
          setReplyText('');
          if (selectedKey) localStorage.removeItem(`arvo_cust_draft_${selectedKey}`);
        },
      }
    );
  };

  const handleCreateFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!followUpSubject.trim() || !ticket) return;

    createTicket.mutate(
      {
        customerId: activeCustomerId,
        subject: followUpSubject.trim(),
        description:
          followUpDescription.trim() || `Follow-up to previous ticket ${ticket.ticketKey}`,
        priority: TicketPriority.MEDIUM,
        linkedFromTicketId: ticket.id,
      },
      {
        onSuccess: (newTicket: any) => {
          setShowFollowUpModal(false);
          setFollowUpSubject('');
          setFollowUpDescription('');
          handleSelectTicket(newTicket.ticketKey);
        },
      }
    );
  };

  const handleReopen = () => {
    customerReopen.mutate({ customerId: activeCustomerId });
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)] overflow-x-hidden">
      {/* Crisp 52px Top Navbar */}
      <header className="h-[52px] shrink-0 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)]">
        <div className="max-w-[1160px] w-full mx-auto px-6 h-full flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandMark size="sm" />
            <span className="text-[14px] font-semibold tracking-[-0.01em] text-[var(--ink-primary)] truncate">
              {customerCompany || 'Acme Corp'} · Support Portal
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowNewTicketModal(true)}
              className="h-8 px-3 rounded-md bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] text-[13px] font-medium transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2]" />
              <span>New Request</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="h-8 w-8 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors flex items-center justify-center cursor-pointer"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-[var(--border-hairline)]">
              <Avatar name={customerName || 'Client'} initials={customerInitials} size="xs" />
              <span className="text-[13px] font-medium text-[var(--ink-secondary)] max-w-[120px] truncate">
                {customerName}
              </span>
            </div>

            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/login');
              }}
              className="h-8 px-2.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Centered Workspace Container */}
      <main className="max-w-[1160px] w-full mx-auto px-6 py-6 flex-1 min-h-0 flex">
        <div className="w-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl overflow-hidden flex h-[calc(100vh-100px)] min-h-[480px]">
          {/* Left Ticket List (300px) */}
          <div
            className={`w-full sm:w-[300px] shrink-0 flex-col bg-[var(--bg-surface)] border-r border-[var(--border-hairline)] overflow-hidden ${
              selectedKey ? 'hidden sm:flex' : 'flex'
            }`}
          >
            <div className="px-4 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                My Requests
              </span>
              <span className="font-mono tabular-nums text-[12px] text-[var(--ink-muted)]">
                {tickets.length}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto slim-scrollbar">
              {listLoading ? (
                <div className="p-4 text-[13px] text-[var(--ink-muted)]">Loading requests…</div>
              ) : tickets.length === 0 ? (
                <div className="p-6 text-[13px] text-[var(--ink-muted)] text-center flex flex-col items-center gap-3">
                  <Building2 className="w-6 h-6 opacity-60" />
                  <div>
                    <div className="font-medium text-[var(--ink-primary)]">No support requests</div>
                    <div className="text-[12px] text-[var(--ink-muted)] mt-0.5">
                      Submit a request to track SLA progress and replies.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowNewTicketModal(true)}
                    className="h-8 px-3 rounded-md bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] text-[13px] font-medium cursor-pointer"
                  >
                    Create Request
                  </button>
                </div>
              ) : (
                tickets.map((t) => (
                  <CustomerTicketRow
                    key={t.ticketKey}
                    ticket={t}
                    isSelected={t.ticketKey === selectedKey}
                    onSelect={() => handleSelectTicket(t.ticketKey)}
                  />
                ))
              )}
            </div>
          </div>

          {/* Right Thread Pane */}
          <div
            className={`flex-1 min-w-0 flex-col overflow-hidden bg-[var(--bg-surface)] ${
              selectedKey ? 'flex' : 'hidden sm:flex'
            }`}
          >
            {!selectedKey ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-[var(--ink-muted)] text-[13px]">
                Select a support request from the list to view conversation updates.
              </div>
            ) : detailLoading ? (
              <div className="flex-1 flex items-center justify-center text-[13px] text-[var(--ink-muted)] gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading request…</span>
              </div>
            ) : detailError || !ticket ? (
              <div className="flex-1 flex items-center justify-center p-6">
                <div className="max-w-md w-full text-center bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-xl p-8">
                  <h3 className="text-[15px] font-semibold text-[var(--ink-primary)] mb-1">
                    Request unavailable
                  </h3>
                  <p className="text-[13px] text-[var(--ink-muted)] mb-5 leading-relaxed">
                    Ticket <span className="font-mono">{selectedKey}</span> does not exist or
                    belongs to another organization.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedKey(null);
                      navigate('/customer');
                    }}
                    className="h-8 px-3.5 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] rounded-md text-[13px] font-medium cursor-pointer"
                  >
                    Return to Requests
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Ticket Header */}
                <div className="shrink-0 px-6 py-4 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                  <div className="sm:hidden mb-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedKey(null);
                        navigate('/customer');
                      }}
                      className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md border border-[var(--border-hairline)] text-[12px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>All requests</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 mb-2 flex-wrap">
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
                    <span
                      className={`text-[12px] font-medium px-2 py-0.5 rounded-md border ${getPriorityColors(
                        ticket.priority
                      )}`}
                    >
                      {getPriorityLabel(ticket.priority)}
                    </span>
                    <SLABadge sla={ticket.sla} size="md" />

                    {ticket.linkedFromTicketKey && (
                      <span className="inline-flex items-center gap-1 text-[12px] font-mono text-[var(--ink-secondary)] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] px-2 py-0.5 rounded-md">
                        <Link2 className="w-3 h-3" />
                        From {ticket.linkedFromTicketKey}
                      </span>
                    )}
                    {ticket.linkedToTicketKey && (
                      <span className="inline-flex items-center gap-1 text-[12px] font-mono text-[var(--ink-secondary)] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] px-2 py-0.5 rounded-md">
                        <Link2 className="w-3 h-3" />
                        Follow-up {ticket.linkedToTicketKey}
                      </span>
                    )}
                  </div>

                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <h1 className="text-[17px] font-semibold tracking-[-0.015em] leading-[1.35] text-[var(--ink-primary)] break-words">
                        {ticket.subject}
                      </h1>
                      <p className="text-[12px] text-[var(--ink-muted)] mt-1 font-mono tabular-nums">
                        Created {formatIST(ticket.createdAt)}
                      </p>
                    </div>

                    {isResolved && !ticket.reopenWindowExpired && (
                      <button
                        type="button"
                        onClick={handleReopen}
                        disabled={customerReopen.isPending}
                        className="h-8 px-3 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[13px] font-medium text-[var(--ink-primary)] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        {customerReopen.isPending ? 'Reopening…' : 'Reopen Ticket'}
                      </button>
                    )}
                  </div>
                </div>

                {/* Editorial Message Thread (NO iMessage bubbles, NO internal notes) */}
                <div className="flex-1 overflow-y-auto slim-scrollbar px-6 py-5 space-y-4">
                  {ticket.messages.map((msg) => {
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

                    const isCustomer = msg.type === MessageType.CUSTOMER;
                    return isCustomer ? (
                      <div
                        key={msg.id}
                        className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4"
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <Avatar name={msg.senderName} size="sm" />
                          <span className="text-[13px] font-medium text-[var(--ink-primary)]">
                            {msg.senderName}
                          </span>
                          <span className="text-[12px] text-[var(--ink-muted)]">You</span>
                          <span className="ml-auto font-mono tabular-nums text-[12px] text-[var(--ink-muted)]">
                            {formatTimeAgo(msg.createdAt)}
                          </span>
                        </div>
                        <p className="text-[14px] leading-[1.6] text-[var(--ink-primary)] whitespace-pre-wrap">
                          {msg.content}
                        </p>
                      </div>
                    ) : (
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
                            Arvo Support
                          </span>
                          <span className="ml-auto font-mono tabular-nums text-[12px] text-[var(--ink-muted)]">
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

                {/* Bottom Reply / Reopen Area */}
                <div className="shrink-0 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                  {isClosed || ticket.reopenWindowExpired ? (
                    <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-[var(--ink-primary)]">
                          Reopen window closed
                        </p>
                        <p className="text-[12px] text-[var(--ink-secondary)] mt-0.5 leading-relaxed">
                          The 5-working-day reopen window has elapsed. Create a linked follow-up
                          request to retain conversation context.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setFollowUpSubject(`[Follow-up to ${ticket.ticketKey}] ${ticket.subject}`);
                          setFollowUpDescription('');
                          setShowFollowUpModal(true);
                        }}
                        className="h-8 px-3.5 rounded-md bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] text-[13px] font-medium transition-colors shrink-0 cursor-pointer whitespace-nowrap"
                      >
                        Create Follow-Up
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {isResolved && (
                        <div className="px-3 py-2 rounded-md border border-[var(--semantic-success-border)] bg-[var(--semantic-success-bg)] text-[12px] text-[var(--semantic-success-fg)] flex items-center justify-between gap-2">
                          <span>
                            Ticket resolved. You can reopen or reply within{' '}
                            <span className="font-mono tabular-nums font-medium">
                              {ticket.remainingReopenMinutes !== undefined &&
                              ticket.remainingReopenMinutes !== null
                                ? `${Math.floor(ticket.remainingReopenMinutes / 540)}d ${Math.floor(
                                    (ticket.remainingReopenMinutes % 540) / 60
                                  )}h`
                                : '5 working days'}
                            </span>
                            .
                          </span>
                        </div>
                      )}

                      <textarea
                        value={replyText}
                        onChange={(e) => handleReplyChange(e.target.value)}
                        onKeyDown={(e) => {
                          if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && replyText.trim()) {
                            e.preventDefault();
                            handleSendReply();
                          }
                        }}
                        placeholder={
                          isResolved
                            ? 'Add a message to reopen and continue this request…'
                            : 'Write a message to Arvo Support…'
                        }
                        rows={2}
                        className="w-full px-3.5 py-2.5 text-[14px] leading-[1.6] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] placeholder-[var(--ink-muted)] resize-none focus:outline-none focus:border-[var(--border-strong)] transition-colors"
                      />

                      <div className="flex items-center justify-between">
                        <div>
                          {replyText.trim() && (
                            <span className="inline-flex items-center gap-1 text-[12px] font-mono text-[var(--ink-muted)]">
                              <Save className="w-3 h-3" /> Draft saved
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={handleSendReply}
                          disabled={customerReply.isPending || !replyText.trim()}
                          className="h-8 px-3.5 rounded-md bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-40 text-[var(--accent-primary-fg)] text-[13px] font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>
                            {customerReply.isPending
                              ? 'Sending…'
                              : isResolved
                              ? 'Reply & Reopen'
                              : 'Send Reply'}
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Linked Follow-up Ticket Dialog */}
      {showFollowUpModal && ticket && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
          onClick={() => setShowFollowUpModal(false)}
        >
          <div
            className="w-full max-w-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-6"
            style={{ boxShadow: 'var(--elevated-shadow)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-hairline)] mb-4">
              <div className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-[var(--ink-secondary)]" />
                <h3 className="text-[15px] font-semibold text-[var(--ink-primary)]">
                  Create Follow-Up Request
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowFollowUpModal(false)}
                className="p-1 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateFollowUp} className="space-y-4">
              <div>
                <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                  Subject
                </label>
                <input
                  type="text"
                  value={followUpSubject}
                  onChange={(e) => setFollowUpSubject(e.target.value)}
                  className="w-full h-9 px-3 text-[13px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--border-strong)]"
                  required
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                  Description
                </label>
                <textarea
                  value={followUpDescription}
                  onChange={(e) => setFollowUpDescription(e.target.value)}
                  rows={3}
                  className="w-full p-3 text-[13px] leading-[1.5] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--border-strong)] resize-none"
                  placeholder="Describe the follow-up details or recurring issue…"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-hairline)]">
                <button
                  type="button"
                  onClick={() => setShowFollowUpModal(false)}
                  className="h-9 px-3.5 text-[13px] font-medium text-[var(--ink-secondary)] border border-[var(--border-hairline)] hover:bg-[var(--bg-subtle)] rounded-md cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    createTicket.isPending ||
                    !followUpSubject.trim() ||
                    !followUpDescription.trim()
                  }
                  className="h-9 px-4 text-[13px] font-medium bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] rounded-md disabled:opacity-40 cursor-pointer"
                >
                  {createTicket.isPending ? 'Submitting…' : 'Submit Follow-Up'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showNewTicketModal && (
        <NewTicketDialog
          defaultCustomerId={activeCustomerId || undefined}
          onClose={() => setShowNewTicketModal(false)}
          onSuccess={(ticketKey) => {
            if (ticketKey) handleSelectTicket(ticketKey);
          }}
        />
      )}
    </div>
  );
};

const CustomerTicketRow: React.FC<{
  ticket: TicketSummary;
  isSelected: boolean;
  onSelect: () => void;
}> = ({ ticket, isSelected, onSelect }) => {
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
      className={`px-4 py-3 cursor-pointer border-b border-[var(--border-hairline)] relative transition-colors ${
        isSelected
          ? 'bg-[var(--bg-selected)]'
          : 'bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
      }`}
    >
      {isSelected && (
        <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[var(--ink-primary)]" />
      )}
      <div className="flex items-center gap-2 mb-1.5">
        <span className="font-mono tabular-nums text-[11.5px] font-medium text-[var(--ink-secondary)]">
          {ticket.ticketKey}
        </span>
        <span
          className={`text-[11px] font-medium px-1.5 py-[1px] rounded border ${getStatusColors(
            ticket.status
          )}`}
        >
          {getStatusLabel(ticket.status)}
        </span>
        <div className="ml-auto shrink-0">
          <SLABadge sla={ticket.sla} size="sm" />
        </div>
      </div>
      <div className="text-[13.5px] font-medium text-[var(--ink-primary)] leading-[1.35] line-clamp-2 mb-1">
        {ticket.subject}
      </div>
      <div className="text-[11px] text-[var(--ink-muted)] font-mono tabular-nums">
        {formatIST(ticket.createdAt)}
      </div>
    </div>
  );
};
