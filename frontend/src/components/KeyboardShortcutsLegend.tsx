import React from 'react';
import { X, Keyboard } from 'lucide-react';

interface KeyboardShortcutsLegendProps {
  onClose: () => void;
}

const shortcuts = [
  { key: '⌘K', description: 'Open command menu' },
  { key: 'J', description: 'Next ticket in queue' },
  { key: 'K', description: 'Previous ticket in queue' },
  { key: 'R', description: 'Switch to Public Reply' },
  { key: 'N', description: 'Switch to Internal Note' },
  { key: '?', description: 'Toggle keyboard shortcuts' },
];

export const KeyboardShortcutsLegend: React.FC<KeyboardShortcutsLegendProps> = ({ onClose }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl w-full max-w-[380px] overflow-hidden"
        style={{ boxShadow: 'var(--elevated-shadow)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-hairline)]">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-[var(--ink-secondary)]" />
            <h2 className="text-[14px] font-semibold text-[var(--ink-primary)]">
              Keyboard Shortcuts
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 hover:bg-[var(--bg-subtle)] rounded-md transition-colors text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
            aria-label="Close shortcuts"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-1.5">
          {shortcuts.map(({ key, description }) => (
            <div
              key={key}
              className="flex items-center justify-between py-1.5 px-1 text-[13px]"
            >
              <span className="text-[var(--ink-secondary)]">{description}</span>
              <kbd className="font-mono text-[11px] font-medium bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] px-2 py-0.5 rounded">
                {key}
              </kbd>
            </div>
          ))}
        </div>

        <div className="px-5 py-2.5 bg-[var(--bg-canvas)] border-t border-[var(--border-hairline)] text-center text-[11px] text-[var(--ink-muted)]">
          Press <kbd className="font-mono">?</kbd> anytime to toggle
        </div>
      </div>
    </div>
  );
};
