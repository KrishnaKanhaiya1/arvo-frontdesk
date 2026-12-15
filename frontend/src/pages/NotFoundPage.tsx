import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sun, Moon, ArrowLeft } from 'lucide-react';
import { usePersona } from '../hooks/usePersona';
import { useTheme } from '../hooks/useTheme';
import { BrandMark } from '../components/BrandMark';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, role } = usePersona();
  const { theme, toggleTheme } = useTheme();

  const handleReturn = () => {
    if (!isAuthenticated) {
      navigate('/login');
    } else if (role === 'customer') {
      navigate('/customer');
    } else {
      navigate('/tickets/ARV-101');
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] flex flex-col justify-between p-6">
      <header className="flex items-center justify-between max-w-4xl w-full mx-auto">
        <div className="flex items-center gap-2.5">
          <BrandMark size="sm" />
          <span className="text-[14px] font-semibold tracking-[-0.01em] text-[var(--ink-primary)]">
            Arvo Frontdesk
          </span>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="h-8 w-8 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors flex items-center justify-center cursor-pointer"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center py-12">
        <div
          className="max-w-md w-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-8 text-center space-y-5"
          style={{ boxShadow: 'var(--elevated-shadow)' }}
        >
          <div className="space-y-2">
            <span className="inline-block font-mono text-[11px] font-medium text-[var(--ink-muted)] bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-2 py-0.5 rounded">
              404 · Not found
            </span>
            <h1 className="text-[18px] font-semibold tracking-[-0.015em] text-[var(--ink-primary)]">
              Page not found
            </h1>
            <p className="text-[13px] text-[var(--ink-secondary)] leading-relaxed">
              The requested path does not exist or requires an authenticated workspace session.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 justify-center pt-1">
            <button
              type="button"
              onClick={handleReturn}
              className="h-9 px-4 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] text-[13px] font-medium rounded-md transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isAuthenticated ? 'Return to Workspace' : 'Sign In'}</span>
            </button>
            <Link
              to="/customer"
              className="h-9 px-4 bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--ink-secondary)] border border-[var(--border-hairline)] text-[13px] font-medium rounded-md transition-colors inline-flex items-center justify-center"
            >
              Client Portal
            </Link>
          </div>
        </div>
      </main>

      <footer className="text-center text-[11px] font-mono text-[var(--ink-muted)]">
        Arvo Frontdesk
      </footer>
    </div>
  );
};
