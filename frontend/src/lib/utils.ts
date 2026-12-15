import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { formatDistanceToNow, format } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { TicketPriority, TicketStatus, type SLAState } from '../types/contracts';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const IST_TZ = 'Asia/Kolkata';

export function formatIST(isoString: string): string {
  try {
    const date = new Date(isoString);
    const ist = toZonedTime(date, IST_TZ);
    return format(ist, 'dd MMM yyyy, hh:mm a');
  } catch {
    return isoString;
  }
}

export function formatISTCompact(isoString: string): string {
  try {
    const date = new Date(isoString);
    const ist = toZonedTime(date, IST_TZ);
    return `${format(ist, 'dd MMM · HH:mm')} IST`;
  } catch {
    return isoString;
  }
}

export function formatISTShort(isoString: string): string {
  try {
    const date = new Date(isoString);
    const ist = toZonedTime(date, IST_TZ);
    return format(ist, 'hh:mm a, dd MMM');
  } catch {
    return isoString;
  }
}

export function formatISTDateOnly(isoString: string): string {
  try {
    const date = new Date(isoString);
    const ist = toZonedTime(date, IST_TZ);
    return format(ist, 'dd MMM yyyy');
  } catch {
    return isoString;
  }
}

export function formatTimeAgo(isoString: string): string {
  try {
    const d = new Date(isoString);
    const diffMs = Date.now() - d.getTime();
    if (diffMs > -60000 && diffMs < 60000) {
      return 'Just now';
    }
    if (diffMs <= -60000) {
      return formatISTShort(isoString);
    }
    return formatDistanceToNow(d, { addSuffix: true });
  } catch {
    return isoString;
  }
}

export function formatMinutes(minutes: number): string {
  if (minutes < 0) minutes = 0;
  const h = Math.floor(minutes / 60);
  const m = Math.floor(minutes % 60);
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function getSLAOverallState(sla: SLAState): 'breached' | 'at-risk' | 'paused' | 'healthy' {
  if (sla.isPaused) return 'paused';
  if (sla.resolution.breached || sla.firstResponse.breached) return 'breached';
  const resRemaining = sla.resolution.remainingBusinessMinutes;
  const resTarget = sla.resolution.targetMinutes;
  if (!sla.resolution.met && resTarget > 0 && resRemaining < resTarget * 0.2) return 'at-risk';
  const frRemaining = sla.firstResponse.remainingBusinessMinutes;
  const frTarget = sla.firstResponse.targetMinutes;
  if (!sla.firstResponse.met && frTarget > 0 && frRemaining < frTarget * 0.2) return 'at-risk';
  return 'healthy';
}

export function getSLAColors(state: 'breached' | 'at-risk' | 'paused' | 'healthy') {
  switch (state) {
    case 'breached':
      return {
        text: 'text-[var(--semantic-critical-fg)]',
        bg: 'bg-[var(--semantic-critical-bg)]',
        border: 'border-[var(--semantic-critical-border)]',
        dot: 'bg-[var(--semantic-critical-dot)]',
      };
    case 'at-risk':
      return {
        text: 'text-[var(--semantic-warning-fg)]',
        bg: 'bg-[var(--semantic-warning-bg)]',
        border: 'border-[var(--semantic-warning-border)]',
        dot: 'bg-[var(--semantic-warning-dot)]',
      };
    case 'paused':
      return {
        text: 'text-[var(--ink-secondary)]',
        bg: 'bg-[var(--bg-subtle)]',
        border: 'border-[var(--border-hairline)]',
        dot: 'bg-[var(--ink-muted)]',
      };
    case 'healthy':
      return {
        text: 'text-[var(--semantic-success-fg)]',
        bg: 'bg-[var(--semantic-success-bg)]',
        border: 'border-[var(--semantic-success-border)]',
        dot: 'bg-[var(--semantic-success-dot)]',
      };
  }
}

export function getPriorityColors(priority: TicketPriority) {
  switch (priority) {
    case TicketPriority.CRITICAL:
      return 'text-[var(--semantic-critical-fg)] bg-[var(--semantic-critical-bg)] border-[var(--semantic-critical-border)]';
    case TicketPriority.MEDIUM:
      return 'text-[var(--semantic-warning-fg)] bg-[var(--semantic-warning-bg)] border-[var(--semantic-warning-border)]';
    case TicketPriority.LOW:
      return 'text-[var(--semantic-success-fg)] bg-[var(--semantic-success-bg)] border-[var(--semantic-success-border)]';
  }
}

export function getPriorityLabel(priority: TicketPriority): string {
  switch (priority) {
    case TicketPriority.CRITICAL:
      return 'Critical';
    case TicketPriority.MEDIUM:
      return 'Medium';
    case TicketPriority.LOW:
      return 'Low';
  }
}

export function getPriorityDotColor(priority: TicketPriority): string {
  switch (priority) {
    case TicketPriority.CRITICAL:
      return 'bg-[var(--semantic-critical-dot)]';
    case TicketPriority.MEDIUM:
      return 'bg-[var(--semantic-warning-dot)]';
    case TicketPriority.LOW:
      return 'bg-[var(--semantic-success-dot)]';
  }
}

export function getStatusLabel(status: TicketStatus): string {
  switch (status) {
    case TicketStatus.OPEN:
      return 'Open';
    case TicketStatus.ASSIGNED:
      return 'Assigned';
    case TicketStatus.WAITING_ON_CUSTOMER:
      return 'Waiting on Customer';
    case TicketStatus.RESOLVED:
      return 'Resolved';
    case TicketStatus.CLOSED:
      return 'Closed';
  }
}

export function getStatusColors(status: TicketStatus) {
  switch (status) {
    case TicketStatus.OPEN:
      return 'text-[var(--semantic-info-fg)] bg-[var(--semantic-info-bg)] border-[var(--semantic-info-border)]';
    case TicketStatus.ASSIGNED:
      return 'text-[var(--semantic-success-fg)] bg-[var(--semantic-success-bg)] border-[var(--semantic-success-border)]';
    case TicketStatus.WAITING_ON_CUSTOMER:
      return 'text-[var(--semantic-warning-fg)] bg-[var(--semantic-warning-bg)] border-[var(--semantic-warning-border)]';
    case TicketStatus.RESOLVED:
      return 'text-[var(--ink-secondary)] bg-[var(--bg-subtle)] border-[var(--border-hairline)]';
    case TicketStatus.CLOSED:
      return 'text-[var(--ink-muted)] bg-[var(--bg-canvas)] border-[var(--border-hairline)]';
  }
}

// Restrained neutral/ink palette for crisp small avatars
const AVATAR_SWATCHES = [
  '#3F3F46',
  '#52525B',
  '#475569',
  '#0F766E',
  '#B45309',
  '#4338CA',
];

export function stringToColor(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_SWATCHES.length;
  return AVATAR_SWATCHES[index];
}
