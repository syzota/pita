import React from 'react';

export const StickerTag: React.FC<{
  children: React.ReactNode;
  tone?: 'lime' | 'lavender' | 'sage' | 'white';
  tilt?: 'left' | 'right' | 'none';
  className?: string;
}> = ({ children, tone = 'lime', tilt = 'left', className = '' }) => {
  const toneClass = {
    lime: 'bg-[#B7D38A] force-dark-text border-[#9FBF6E]',
    lavender: 'bg-[#EAD6FF] text-[#4C3563] border-[#D7B6F5]',
    sage: 'bg-[#C2D8B6] force-dark-text border-[#A7C497]',
    white: 'bg-white text-[#5B3D78] border-[#EAD6FF]',
  }[tone];

  const tiltClass = {
    left: '-rotate-2',
    right: 'rotate-2',
    none: '',
  }[tilt];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-[0.1em] border shadow-xs ${toneClass} ${tiltClass} ${className}`}
    >
      {children}
    </span>
  );
};

export const WavyLine: React.FC<{
  color?: string;
  className?: string;
}> = ({ color = '#8D67B1', className = '' }) => (
  <svg
    width="104"
    height="14"
    viewBox="0 0 104 14"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M3 8.5C11.5 2.5 20 12.5 29 7.5C38 2.5 46 12 55 7.5C64 3 72 12 81 7.5C90 3 96 10 101 6.5"
      stroke={color}
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const SparkleStar: React.FC<{
  color?: string;
  size?: number;
  className?: string;
}> = ({ color = '#B7D38A', size = 22, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={`animate-twinkle ${className}`}
  >
    <path
      d="M14 2C14.7 9.3 18.7 13.3 26 14C18.7 14.7 14.7 18.7 14 26C13.3 18.7 9.3 14.7 2 14C9.3 13.3 13.3 9.3 14 2Z"
      fill={color}
    />
  </svg>
);

export const ScallopStickerBadge: React.FC<{
  label: string;
  className?: string;
}> = ({ label, className = '' }) => (
  <div
    className={`force-dark-text inline-flex items-center justify-center px-3.5 py-2 rounded-2xl bg-[#B7D38A] font-display font-bold text-xs uppercase tracking-wider border-2 border-white shadow-md rotate-6 ${className}`}
  >
    {label}
  </div>
);
