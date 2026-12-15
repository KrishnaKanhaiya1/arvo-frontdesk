import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useCreateTicket, useCustomers } from '../hooks/useTickets';
import { TicketPriority } from '../types/contracts';

interface NewTicketDialogProps {
  onClose: () => void;
  defaultCustomerId?: string;
  onSuccess?: (ticketKey: string) => void;
}

export const NewTicketDialog: React.FC<NewTicketDialogProps> = ({
  onClose,
  defaultCustomerId,
  onSuccess,
}) => {
  const { data: customers = [] } = useCustomers();
  const createTicket = useCreateTicket();

  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriority>(TicketPriority.MEDIUM);
  const [customerId, setCustomerId] = useState(defaultCustomerId || '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalCustomerId = defaultCustomerId || customerId;
    if (!subject.trim() || !description.trim() || !finalCustomerId) {
      setErrorMsg('Please complete all required fields.');
      return;
    }
    setErrorMsg(null);
    createTicket.mutate(
      {
        subject: subject.trim(),
        description: description.trim(),
        priority,
        customerId: finalCustomerId,
      },
      {
        onSuccess: (data: any) => {
          onSuccess?.(data?.ticketKey || data?.ticket?.ticketKey || '');
          onClose();
        },
        onError: (err: any) => {
          setErrorMsg(
            err?.response?.data?.error?.message || err?.message || 'Failed to create ticket.'
          );
        },
      }
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="bg-[var(--bg-surface)] text-[var(--ink-primary)] border border-[var(--border-hairline)] rounded-xl w-full max-w-[500px] max-h-[90vh] overflow-y-auto"
        style={{ boxShadow: 'var(--elevated-shadow)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-hairline)]">
          <div>
            <h2 className="text-[15px] font-semibold text-[var(--ink-primary)]">
              Create Support Ticket
            </h2>
            <p className="text-[12px] text-[var(--ink-muted)] mt-0.5">
              Tracked against 09:30–18:30 IST SLA windows
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 hover:bg-[var(--bg-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] rounded-md transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 bg-[var(--semantic-critical-bg)] border border-[var(--semantic-critical-border)] rounded-lg text-[12px] text-[var(--semantic-critical-fg)]">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
              Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary of the issue"
              required
              className="w-full h-9 px-3 text-[13px] border border-[var(--border-hairline)] rounded-md bg-[var(--bg-canvas)] text-[var(--ink-primary)] placeholder-[var(--ink-muted)] focus:outline-none focus:border-[var(--border-strong)]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Impact, reproduction steps, and environment details…"
              rows={4}
              required
              className="w-full px-3 py-2 text-[13px] leading-[1.55] border border-[var(--border-hairline)] rounded-md bg-[var(--bg-canvas)] text-[var(--ink-primary)] placeholder-[var(--ink-muted)] resize-none focus:outline-none focus:border-[var(--border-strong)]"
            />
          </div>

          <div className={defaultCustomerId ? 'space-y-3' : 'grid grid-cols-2 gap-3'}>
            <div>
              <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TicketPriority)}
                className="w-full h-9 px-3 text-[13px] border border-[var(--border-hairline)] rounded-md bg-[var(--bg-canvas)] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--border-strong)]"
              >
                <option value={TicketPriority.CRITICAL}>Critical (FR 2h / Same day)</option>
                <option value={TicketPriority.MEDIUM}>Medium (FR 4.5h / 3d)</option>
                <option value={TicketPriority.LOW}>Low (FR 9h / 5d)</option>
              </select>
            </div>

            {!defaultCustomerId && (
              <div>
                <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                  Customer
                </label>
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  required
                  className="w-full h-9 px-3 text-[13px] border border-[var(--border-hairline)] rounded-md bg-[var(--bg-canvas)] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--border-strong)]"
                >
                  <option value="">Select customer…</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.company})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-hairline)]">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-3.5 text-[13px] font-medium text-[var(--ink-secondary)] border border-[var(--border-hairline)] rounded-md hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                createTicket.isPending ||
                !subject.trim() ||
                !description.trim() ||
                (!defaultCustomerId && !customerId)
              }
              className="h-9 px-4 text-[13px] font-medium bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] rounded-md transition-colors disabled:opacity-40 cursor-pointer"
            >
              {createTicket.isPending ? 'Creating…' : 'Create Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
