import React, { useState, useRef, useEffect } from 'react';
import { usePersona } from '../hooks/usePersona';
import { useNavigate } from 'react-router-dom';
import { LogOut, ChevronDown, Check } from 'lucide-react';
import { Avatar } from './Avatar';

export const PersonaSwitcher: React.FC = () => {
  const {
    mode,
    agentId,
    actorName,
    agentInitials,
    agentColor,
    setAgentPersona,
    setCustomerPersona,
    logout,
  } = usePersona();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handler);
    window.addEventListener('keydown', keyHandler);
    return () => {
      document.removeEventListener('mousedown', handler);
      window.removeEventListener('keydown', keyHandler);
    };
  }, []);

  const handleAgentSelect = async (id: string) => {
    setIsOpen(false);
    await setAgentPersona(id);
    navigate('/tickets/ARV-101');
  };

  const handleCustomerSelect = async () => {
    setIsOpen(false);
    await setCustomerPersona();
    navigate('/customer');
  };

  const personas = [
    { id: 'agent-meera', label: 'Meera Krishnan', title: 'Support Lead', color: '#27272A' },
    { id: 'agent-rahul', label: 'Rahul Sharma', title: 'Support Agent', color: '#3F3F46' },
    { id: 'agent-priya', label: 'Priya Nair', title: 'Support Agent', color: '#0F766E' },
  ];

  const activePersona = personas.find((p) => p.id === agentId);
  const currentLabel =
    mode === 'customer'
      ? 'Vikram'
      : activePersona?.label.split(' ')[0] || actorName?.split(' ')[0] || 'Meera';

  return (
    <div className="relative flex items-center" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="h-8 pl-1.5 pr-2.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[13px] font-medium text-[var(--ink-primary)] transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap"
        aria-expanded={isOpen}
        aria-label="Switch persona or sign out"
      >
        <Avatar
          name={activePersona?.label || actorName || 'Agent'}
          initials={agentInitials}
          color={activePersona?.color || agentColor}
          size="xs"
        />
        <span className="truncate max-w-[96px]">{currentLabel}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          className="absolute right-0 top-full mt-1.5 w-60 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5 z-50"
          style={{ boxShadow: 'var(--popover-shadow)' }}
        >
          <div className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-muted)]">
            Support Staff
          </div>

          <div className="space-y-0.5">
            {personas.map((p) => {
              const isActive = mode === 'agent' && agentId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleAgentSelect(p.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[13px] transition-colors text-left cursor-pointer ${
                    isActive
                      ? 'bg-[var(--bg-selected)] text-[var(--ink-primary)] font-medium'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <Avatar name={p.label} color={p.color} size="xs" />
                    <div className="truncate">
                      <div className="leading-tight text-[var(--ink-primary)]">{p.label}</div>
                      <div className="text-[11px] text-[var(--ink-muted)]">{p.title}</div>
                    </div>
                  </div>
                  {isActive && <Check className="w-3.5 h-3.5 text-[var(--ink-primary)] shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="px-2.5 pt-2.5 pb-1 mt-1.5 border-t border-[var(--border-hairline)] text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-muted)]">
            Client Portal
          </div>

          <button
            type="button"
            onClick={handleCustomerSelect}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[13px] transition-colors text-left cursor-pointer ${
              mode === 'customer'
                ? 'bg-[var(--bg-selected)] text-[var(--ink-primary)] font-medium'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            <div className="flex items-center gap-2 truncate">
              <Avatar name="Vikram Patel" initials="VP" color="#0F766E" size="xs" />
              <div className="truncate">
                <div className="leading-tight text-[var(--ink-primary)]">Vikram Patel</div>
                <div className="text-[11px] text-[var(--ink-muted)]">Acme Corp Client</div>
              </div>
            </div>
            {mode === 'customer' && (
              <Check className="w-3.5 h-3.5 text-[var(--ink-primary)] shrink-0" />
            )}
          </button>

          <div className="pt-1.5 mt-1.5 border-t border-[var(--border-hairline)]">
            <button
              type="button"
              onClick={async () => {
                setIsOpen(false);
                await logout();
                navigate('/login');
              }}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[13px] font-medium text-[var(--semantic-critical-fg)] hover:bg-[var(--semantic-critical-bg)] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
