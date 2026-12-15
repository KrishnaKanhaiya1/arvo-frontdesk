import React from 'react';
import { Loader2 } from 'lucide-react';
import { BrandMark } from './BrandMark';

export const WakeUpScreen: React.FC = () => {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <div className="flex flex-col items-center max-w-xs text-center px-4">
        <div className="mb-5">
          <BrandMark size="md" />
        </div>
        <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-[var(--ink-primary)] mb-1.5">
          Arvo Frontdesk
        </h2>
        <div className="flex items-center gap-2 text-[13px] text-[var(--ink-muted)]">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>Connecting to workspace…</span>
        </div>
      </div>
    </div>
  );
};
