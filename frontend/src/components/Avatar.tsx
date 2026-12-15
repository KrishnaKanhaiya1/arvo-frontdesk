import React from 'react';
import { stringToColor } from '../lib/utils';

interface AvatarProps {
  name: string;
  initials?: string;
  color?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  name,
  initials,
  color,
  size = 'md',
  className = '',
}) => {
  const computedInitials =
    initials ||
    (name
      ? name
          .trim()
          .split(/\s+/)
          .map((n) => n[0])
          .join('')
          .slice(0, 2)
          .toUpperCase()
      : '?');
  const bgColor = color || stringToColor(name || 'User');

  const sizeClasses = {
    xs: 'w-5 h-5 text-[10px]',
    sm: 'w-6 h-6 text-[11px]',
    md: 'w-7 h-7 text-[11px]',
    lg: 'w-9 h-9 text-[12px]',
  };

  return (
    <div
      className={`inline-flex items-center justify-center rounded-full font-medium select-none shrink-0 text-white ${sizeClasses[size]} ${className}`}
      style={{ backgroundColor: bgColor }}
      aria-label={name}
    >
      {computedInitials}
    </div>
  );
};
