import React from 'react';

interface BrandMarkProps {
  size?: 'sm' | 'md';
}

export const BrandMark: React.FC<BrandMarkProps> = ({ size = 'sm' }) => {
  const dims = size === 'sm' ? 'w-7 h-7 rounded-md' : 'w-8 h-8 rounded-lg';
  const svgSize = size === 'sm' ? 'w-4 h-4' : 'w-4.5 h-4.5';

  return (
    <div
      className={`${dims} bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] flex items-center justify-center shrink-0 select-none`}
      aria-hidden="true"
    >
      <svg className={svgSize} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 4.5L19 19.5H16L12 10.8L8 19.5H5L12 4.5Z"
          fill="currentColor"
        />
        <path
          d="M8.5 15.2H15.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
