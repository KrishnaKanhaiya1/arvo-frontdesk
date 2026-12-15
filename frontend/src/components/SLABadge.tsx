import React from 'react';
import type { SLAState } from '../types/contracts';
import { getSLAOverallState, getSLAColors, formatMinutes } from '../lib/utils';

interface SLABadgeProps {
  sla: SLAState;
  size?: 'sm' | 'md';
  className?: string;
  onClick?: () => void;
}

export const SLABadge: React.FC<SLABadgeProps> = ({
  sla,
  size = 'sm',
  className = '',
  onClick,
}) => {
  const overallState = getSLAOverallState(sla);
  const colors = getSLAColors(overallState);

  const isFirstResponseActive = !sla.firstResponse.met;
  const activeSla = isFirstResponseActive ? sla.firstResponse : sla.resolution;
  const labelPrefix = isFirstResponseActive ? 'FR' : 'RES';

  let text = '';
  if (overallState === 'breached') {
    text = activeSla.breached ? `${labelPrefix} Breached` : 'Breached';
  } else if (overallState === 'paused') {
    text = sla.pauseReason === 'waiting_on_customer' ? 'Paused' : 'Off-Hours';
  } else if (sla.resolution.met) {
    text = 'SLA Met';
  } else {
    text = `${labelPrefix} ${formatMinutes(activeSla.remainingBusinessMinutes)}`;
  }

  const ariaSummary = `First response ${
    sla.firstResponse.met
      ? 'met'
      : sla.firstResponse.breached
      ? 'breached'
      : `${formatMinutes(sla.firstResponse.remainingBusinessMinutes)} remaining`
  }; resolution ${
    sla.resolution.met
      ? 'met'
      : sla.resolution.breached
      ? 'breached'
      : `${formatMinutes(sla.resolution.remainingBusinessMinutes)} remaining`
  }`;

  const Element = onClick ? 'button' : 'span';

  return (
    <Element
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      aria-label={ariaSummary}
      className={`inline-flex items-center gap-1.5 font-mono tabular-nums border rounded select-none transition-colors whitespace-nowrap ${
        size === 'sm'
          ? 'text-[11px] leading-none font-medium px-1.5 py-[3px]'
          : 'text-[12px] leading-none font-medium px-2 py-1 rounded-md'
      } ${colors.bg} ${colors.text} ${colors.border} ${
        onClick ? 'cursor-pointer hover:opacity-85' : ''
      } ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${colors.dot}`} />
      <span>{text}</span>
    </Element>
  );
};
