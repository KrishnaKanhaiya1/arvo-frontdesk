import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Sun, Moon, Eye, EyeOff, ArrowRight, Lock, ShieldCheck, Layers } from 'lucide-react';
import { usePersona } from '../hooks/usePersona';
import { useTheme } from '../hooks/useTheme';
import { useSystemClock } from '../hooks/useTickets';
import { BrandMark } from '../components/BrandMark';
import { formatISTCompact } from '../lib/utils';

type PortalTab = 'agent' | 'customer';

const DEMO_PERSONAS = [
  {
    id: 'agent-meera',
    name: 'Meera',
    roleLabel: 'Lead',
    subtext: 'Support Lead · Operations',
    email: 'meera@arvo.systems',
  },
  {
    id: 'agent-rahul',
    name: 'Rahul',
    roleLabel: 'Agent',
    subtext: 'Tier 2 Support Agent',
    email: 'rahul@arvo.systems',
  },
  {
    id: 'agent-priya',
    name: 'Priya',
    roleLabel: 'Agent',
    subtext: 'Tier 1 Support Agent',
    email: 'priya@arvo.systems',
  },
  {
    id: 'cust-acme',
    name: 'Vikram',
    roleLabel: 'Client',
    subtext: 'Acme Corp Portal',
    email: 'vikram@acmecorp.in',
  },
];

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const returnUrl = (location.state as any)?.from as string | undefined;
  const { loginWithEmail, registerNewCustomer, actorId, actorName, role } = usePersona();
  const { theme, toggleTheme } = useTheme();
  const { data: clock } = useSystemClock();

  const [portalTab, setPortalTab] = useState<PortalTab>('agent');
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [regName, setRegName] = useState('');
  const [regCompany, setRegCompany] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Sign in – Arvo Frontdesk';
  }, []);

  const redirectAfterAuth = (userRole: string) => {
    if (userRole === 'customer') {
      if (returnUrl && returnUrl.startsWith('/customer')) {
        navigate(returnUrl, { replace: true });
      } else {
        navigate('/customer', { replace: true });
      }
    } else {
      if (returnUrl && returnUrl.startsWith('/tickets')) {
        navigate(returnUrl, { replace: true });
      } else {
        navigate('/tickets/ARV-101', { replace: true });
      }
    }
  };

  const validateEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !validateEmail(email)) {
      setErrorMsg('Enter a valid work email address.');
      return;
    }
    if (!password.trim()) {
      setErrorMsg('Enter your password.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg(null);
      const user = await loginWithEmail(email.trim(), password.trim());
      redirectAfterAuth(user.role);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Invalid email or password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regCompany.trim() || !regEmail.trim() || !regPassword.trim()) {
      setErrorMsg('Complete all required registration fields.');
      return;
    }
    if (!validateEmail(regEmail)) {
      setErrorMsg('Enter a valid work email address.');
      return;
    }
    if (regPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg(null);
      await registerNewCustomer({
        name: regName.trim(),
        company: regCompany.trim(),
        email: regEmail.trim(),
        password: regPassword.trim(),
      });
      redirectAfterAuth('customer');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Registration failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickLogin = async (userEmail: string) => {
    setErrorMsg(null);
    try {
      setIsSubmitting(true);
      const user = await loginWithEmail(userEmail, 'arvo2026');
      redirectAfterAuth(user.role);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Demo login failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isBusinessHours = clock?.isBusinessHours;

  return (
    <div className="min-h-screen w-full flex bg-[var(--bg-surface)] text-[var(--ink-primary)] overflow-x-hidden">
      {/* Left Column: Clean Auth Form */}
      <div className="flex-1 flex flex-col justify-between p-6 sm:p-8 min-w-0">
        {/* Top Utility Row */}
        <header className="flex items-center justify-between">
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
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        {/* Centered Auth Stack */}
        <main className="w-full max-w-[400px] mx-auto my-auto py-8">
          {actorId && (
            <div className="mb-5 flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[12px]">
              <span className="truncate text-[var(--ink-secondary)]">
                Active session:{' '}
                <span className="font-medium text-[var(--ink-primary)]">{actorName}</span>
              </span>
              <Link
                to={role === 'customer' ? '/customer' : '/tickets/ARV-101'}
                className="inline-flex items-center gap-1 font-medium text-[var(--ink-primary)] hover:underline shrink-0"
              >
                Continue <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          )}

          {/* Minimal Segmented Control: Agent Workspace | Client Portal */}
          <div className="grid grid-cols-2 p-1 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)] mb-6">
            <button
              type="button"
              onClick={() => {
                setPortalTab('agent');
                setIsRegisterMode(false);
                setErrorMsg(null);
              }}
              className={`h-8 rounded-md text-[13px] font-medium transition-colors cursor-pointer ${
                portalTab === 'agent'
                  ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-2xs'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Agent Workspace
            </button>
            <button
              type="button"
              onClick={() => {
                setPortalTab('customer');
                setErrorMsg(null);
              }}
              className={`h-8 rounded-md text-[13px] font-medium transition-colors cursor-pointer ${
                portalTab === 'customer'
                  ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-2xs'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Client Portal
            </button>
          </div>

          <div className="mb-5">
            <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
              {portalTab === 'customer' && isRegisterMode
                ? 'Create client account'
                : 'Sign in to Frontdesk'}
            </h1>
            <p className="text-[13px] text-[var(--ink-secondary)] mt-1">
              {portalTab === 'agent'
                ? 'Access support queues, SLA timers, and audit records.'
                : isRegisterMode
                ? 'Register your organization for the client support portal.'
                : 'View active support requests and SLA response progress.'}
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 rounded-lg border border-[var(--semantic-critical-border)] bg-[var(--semantic-critical-bg)] px-3 py-2 text-[12px] text-[var(--semantic-critical-fg)]">
              {errorMsg}
            </div>
          )}

          {portalTab === 'customer' && isRegisterMode ? (
            <form onSubmit={handleRegister} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Aditi Sen"
                    required
                    className="w-full h-9 px-3 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[13px] text-[var(--ink-primary)] placeholder-[var(--ink-muted)] focus:outline-none focus:border-[var(--border-strong)]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                    Company
                  </label>
                  <input
                    type="text"
                    value={regCompany}
                    onChange={(e) => setRegCompany(e.target.value)}
                    placeholder="Acme Corp"
                    required
                    className="w-full h-9 px-3 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[13px] text-[var(--ink-primary)] placeholder-[var(--ink-muted)] focus:outline-none focus:border-[var(--border-strong)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                  Work Email
                </label>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="name@company.in"
                  required
                  className="w-full h-9 px-3 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[13px] text-[var(--ink-primary)] placeholder-[var(--ink-muted)] focus:outline-none focus:border-[var(--border-strong)]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    required
                    minLength={6}
                    className="w-full h-9 px-3 pr-9 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[13px] text-[var(--ink-primary)] placeholder-[var(--ink-muted)] focus:outline-none focus:border-[var(--border-strong)]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2.5 top-2.5 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-9 rounded-md bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] text-[13px] font-medium transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? 'Creating account…' : 'Create Account'}
              </button>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsRegisterMode(false);
                    setErrorMsg(null);
                  }}
                  className="text-[12px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  Already registered? Sign in
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={
                    portalTab === 'agent' ? 'meera@arvo.systems' : 'vikram@acmecorp.in'
                  }
                  required
                  autoComplete="email"
                  className="w-full h-9 px-3 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[13px] text-[var(--ink-primary)] placeholder-[var(--ink-muted)] focus:outline-none focus:border-[var(--border-strong)]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    required
                    autoComplete="current-password"
                    className="w-full h-9 px-3 pr-9 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[13px] text-[var(--ink-primary)] placeholder-[var(--ink-muted)] focus:outline-none focus:border-[var(--border-strong)]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2.5 top-2.5 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-9 rounded-md bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-fg)] text-[13px] font-medium transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>{isSubmitting ? 'Signing in…' : 'Sign In'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {portalTab === 'customer' && (
                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsRegisterMode(true);
                      setErrorMsg(null);
                    }}
                    className="text-[12px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    New customer? Create client account
                  </button>
                </div>
              )}
            </form>
          )}

          {/* Hairline Divider + 2x2 Instant Demo Access */}
          <div className="mt-7">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-[var(--border-hairline)]" />
              <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-muted)] whitespace-nowrap">
                Instant Demo Access
              </span>
              <div className="flex-1 h-px bg-[var(--border-hairline)]" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              {DEMO_PERSONAS.map((persona) => (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => handleQuickLogin(persona.email)}
                  disabled={isSubmitting}
                  className="px-3 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] hover:border-[var(--border-strong)] transition-colors text-left cursor-pointer disabled:opacity-50"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[13px] font-medium text-[var(--ink-primary)]">
                      {persona.name} · {persona.roleLabel}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)] truncate mt-0.5">
                    {persona.subtext}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </main>

        {/* Quiet Footer Note */}
        <footer className="text-center text-[11px] text-[var(--ink-muted)]">
          Synthetic demo environment · Password: <span className="font-mono">arvo2026</span>
        </footer>
      </div>

      {/* Right Column: Subtle Dot-Grid + Pure-UI Product Spec Preview Card */}
      <aside className="hidden lg:flex w-[46%] bg-[var(--bg-canvas)] border-l border-[var(--border-hairline)] dot-grid items-center justify-center p-10">
        <div
          className="w-full max-w-[420px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden"
          style={{ boxShadow: 'var(--elevated-shadow)' }}
        >
          {/* Card Header */}
          <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-3">
            <div>
              <div className="text-[13px] font-semibold text-[var(--ink-primary)]">
                Arvo SLA Core
              </div>
              <div className="text-[12px] font-mono tabular-nums text-[var(--ink-muted)] mt-0.5">
                {clock?.currentTime
                  ? formatISTCompact(clock.currentTime)
                  : '09:30–18:30 Mon–Fri IST'}
              </div>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-md border ${
                isBusinessHours
                  ? 'bg-[var(--semantic-success-bg)] text-[var(--semantic-success-fg)] border-[var(--semantic-success-border)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)] border-[var(--border-hairline)]'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isBusinessHours
                    ? 'bg-[var(--semantic-success-dot)]'
                    : 'bg-[var(--ink-muted)]'
                }`}
              />
              {isBusinessHours ? 'IST Window Open' : 'Holiday / Off-Hours'}
            </span>
          </div>

          {/* 3 Operational Invariant Rows */}
          <div className="divide-y divide-[var(--border-hairline)]">
            <div className="px-5 py-4 flex items-start gap-3">
              <div className="w-7 h-7 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] flex items-center justify-center text-[var(--ink-secondary)] shrink-0 mt-0.5">
                <Layers className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-medium text-[var(--ink-primary)]">
                  CAS Lock · Zero duplicate replies
                </div>
                <p className="text-[12px] text-[var(--ink-secondary)] mt-0.5 leading-relaxed">
                  Optimistic ticket versioning prevents concurrent agent claims and stale overwrites.
                </p>
              </div>
            </div>

            <div className="px-5 py-4 flex items-start gap-3">
              <div className="w-7 h-7 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] flex items-center justify-center text-[var(--ink-secondary)] shrink-0 mt-0.5">
                <Lock className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-medium text-[var(--ink-primary)]">
                  Isolated Notes · Zero customer leaks
                </div>
                <p className="text-[12px] text-[var(--ink-secondary)] mt-0.5 leading-relaxed">
                  Internal staff notes stay physically separated from customer API responses and exports.
                </p>
              </div>
            </div>

            <div className="px-5 py-4 flex items-start gap-3">
              <div className="w-7 h-7 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] flex items-center justify-center text-[var(--ink-secondary)] shrink-0 mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-medium text-[var(--ink-primary)]">
                  Append-Only Audit · Immutable timeline
                </div>
                <p className="text-[12px] text-[var(--ink-secondary)] mt-0.5 leading-relaxed">
                  Database triggers record every claim, SLA recalculation, and state transition.
                </p>
              </div>
            </div>
          </div>

          <div className="px-5 py-3 bg-[var(--bg-canvas)] border-t border-[var(--border-hairline)] flex items-center justify-between text-[11px] font-mono tabular-nums text-[var(--ink-muted)]">
            <span>Mon–Fri · 09:30–18:30 IST</span>
            <span>Holiday &amp; Wait-Pause Aware</span>
          </div>
        </div>
      </aside>
    </div>
  );
};
