import React, { useState } from 'react';
import { Plus, Sun, Moon, Search } from 'lucide-react';
import { DemoClockPopover } from './DemoClockPopover';
import { PersonaSwitcher } from './PersonaSwitcher';
import { NewTicketDialog } from './NewTicketDialog';
import { BrandMark } from './BrandMark';
import { useTheme } from '../hooks/useTheme';

interface TopBarProps {
  onOpenCommandPalette?: () => void;
  clockOpen?: boolean;
  onClockOpenChange?: (open: boolean) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  onOpenCommandPalette,
  clockOpen,
  onClockOpenChange,
}) => {
  const { theme, toggleTheme } = useTheme();
  const [showNewTicket, setShowNewTicket] = useState(false);

  return (
    <>
      <header className="h-12 shrink-0 flex items-center px-4 gap-3 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] z-20">
        {/* Left: Minimal Brand */}
        <div className="flex items-center gap-2.5 shrink-0">
          <BrandMark size="sm" />
          <span className="text-[14px] font-semibold tracking-[-0.01em] text-[var(--ink-primary)] whitespace-nowrap">
            Arvo Frontdesk
          </span>
        </div>

        <div className="h-4 w-px bg-[var(--border-hairline)] hidden sm:block shrink-0" />

        {/* Center-Left: Compact Interactive Demo Clock Pill */}
        <div className="hidden sm:flex items-center shrink-0 max-w-[240px]">
          <DemoClockPopover externalOpen={clockOpen} onExternalOpenChange={onClockOpenChange} />
        </div>

        <div className="flex-1 min-w-2" />

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {onOpenCommandPalette && (
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="h-8 px-2.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-selected)] text-[12px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
              aria-label="Open command palette"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Search</span>
              <kbd className="font-mono text-[11px] text-[var(--ink-muted)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded px-1 py-0.2 leading-none">
                ⌘K
              </kbd>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowNewTicket(true)}
            className="h-8 px-3 rounded-md bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] text-[13px] font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2]" />
            <span>New Ticket</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="h-8 w-8 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors flex items-center justify-center cursor-pointer"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <PersonaSwitcher />
        </div>
      </header>

      {showNewTicket && <NewTicketDialog onClose={() => setShowNewTicket(false)} />}
    </>
  );
};
