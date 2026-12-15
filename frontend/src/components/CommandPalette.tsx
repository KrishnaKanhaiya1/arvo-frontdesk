import React, { useState, useEffect } from 'react';
import { Search, Clock, RotateCcw, Sun, Moon, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTickets } from '../hooks/useTickets';
import { usePersona } from '../hooks/usePersona';
import { useTheme } from '../hooks/useTheme';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenClock: () => void;
  onOpenReset: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onOpenClock,
  onOpenReset,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();
  const { data: tickets = [] } = useTickets();
  const { setAgentPersona, isLead } = usePersona();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const cleanQ = query.trim().toLowerCase();

  const ticketMatches = tickets
    .filter(
      (t) =>
        t.ticketKey.toLowerCase().includes(cleanQ) ||
        t.subject.toLowerCase().includes(cleanQ) ||
        t.customerName.toLowerCase().includes(cleanQ) ||
        t.customerCompany.toLowerCase().includes(cleanQ)
    )
    .slice(0, 6);

  const actionItems = [
    ...(isLead
      ? [
          {
            id: 'demo-clock',
            label: 'Open simulation clock & holidays',
            category: 'Lead',
            icon: <Clock className="w-4 h-4" />,
            run: () => {
              onClose();
              onOpenClock();
            },
          },
          {
            id: 'reset-demo',
            label: 'Reset canonical demo dataset',
            category: 'Lead',
            icon: <RotateCcw className="w-4 h-4" />,
            run: () => {
              onClose();
              onOpenReset();
            },
          },
        ]
      : []),
    {
      id: 'toggle-theme',
      label: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`,
      category: 'Theme',
      icon: theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />,
      run: () => {
        toggleTheme();
        onClose();
      },
    },
    {
      id: 'switch-meera',
      label: 'Switch persona to Meera Krishnan (Lead)',
      category: 'Persona',
      icon: <User className="w-4 h-4" />,
      run: async () => {
        await setAgentPersona('agent-meera');
        onClose();
      },
    },
    {
      id: 'switch-rahul',
      label: 'Switch persona to Rahul Sharma (Agent)',
      category: 'Persona',
      icon: <User className="w-4 h-4" />,
      run: async () => {
        await setAgentPersona('agent-rahul');
        onClose();
      },
    },
    {
      id: 'switch-priya',
      label: 'Switch persona to Priya Nair (Agent)',
      category: 'Persona',
      icon: <User className="w-4 h-4" />,
      run: async () => {
        await setAgentPersona('agent-priya');
        onClose();
      },
    },
  ].filter(
    (a) => a.label.toLowerCase().includes(cleanQ) || a.category.toLowerCase().includes(cleanQ)
  );

  const allItems = [
    ...ticketMatches.map((t) => ({
      id: `ticket-${t.ticketKey}`,
      type: 'ticket' as const,
      ticket: t,
      run: () => {
        navigate(`/tickets/${t.ticketKey}`);
        onClose();
      },
    })),
    ...actionItems.map((a) => ({
      id: a.id,
      type: 'action' as const,
      action: a,
      run: a.run,
    })),
  ];

  const handleKeyDownNav = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (allItems.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + (allItems.length || 1)) % (allItems.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (allItems[selectedIndex]) {
        allItems[selectedIndex].run();
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/50 backdrop-blur-[2px] px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-hidden flex flex-col"
        style={{ boxShadow: 'var(--elevated-shadow)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center px-4 h-12 border-b border-[var(--border-hairline)] gap-3 bg-[var(--bg-surface)]">
          <Search className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDownNav}
            placeholder="Search tickets or run a command…"
            className="flex-1 bg-transparent text-[14px] text-[var(--ink-primary)] placeholder-[var(--ink-muted)] focus:outline-none"
          />
          <kbd className="px-1.5 py-0.5 text-[11px] font-mono text-[var(--ink-muted)] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded">
            Esc
          </kbd>
        </div>

        <div className="max-h-[360px] overflow-y-auto slim-scrollbar p-1.5 space-y-0.5">
          {allItems.length === 0 ? (
            <div className="py-8 text-center text-[13px] text-[var(--ink-muted)]">
              No matches for "{query}"
            </div>
          ) : (
            allItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              if (item.type === 'ticket') {
                const t = item.ticket;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.run}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer text-[13px] transition-colors text-left ${
                      isSelected
                        ? 'bg-[var(--bg-selected)] text-[var(--ink-primary)]'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <span className="font-mono tabular-nums text-[12px] text-[var(--ink-muted)] shrink-0">
                      {t.ticketKey}
                    </span>
                    <span className="truncate flex-1 font-medium text-[var(--ink-primary)]">
                      {t.subject}
                    </span>
                    <span className="text-[12px] text-[var(--ink-muted)] shrink-0">
                      {t.customerCompany}
                    </span>
                  </button>
                );
              }

              const a = item.action;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.run}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer text-[13px] transition-colors text-left ${
                    isSelected
                      ? 'bg-[var(--bg-selected)] text-[var(--ink-primary)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <span className="text-[var(--ink-muted)] shrink-0">{a.icon}</span>
                  <span className="flex-1 font-medium text-[var(--ink-primary)]">{a.label}</span>
                  <span className="text-[11px] font-mono text-[var(--ink-muted)]">
                    {a.category}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] flex items-center justify-between text-[11px] text-[var(--ink-muted)] font-mono">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
          </div>
          <span>Command Menu</span>
        </div>
      </div>
    </div>
  );
};
