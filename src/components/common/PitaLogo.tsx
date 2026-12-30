import React from 'react';

interface PitaLogoProps {
  variant?: 'horizontal' | 'compact';
  inverted?: boolean;
  subtitle?: string;
  showSubtitle?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Original vector-style brand mark for PITA — Rumah Singgah Kanker Etam.
 * Symbolizes shelter (gentle pitched roof), care (overlapping ribbon embrace),
 * and hope (subtle botanical leaf sprout) using the Lavender Fields palette.
 */
export const PitaLogo: React.FC<PitaLogoProps> = ({
  variant = 'horizontal',
  inverted = false,
  subtitle = 'Rumah Singgah Kanker Etam',
  showSubtitle = false,
  size = 'md',
  className = '',
}) => {
  const iconSizes = {
    sm: 32,
    md: 40,
    lg: 48,
  };
  const px = iconSizes[size];

  const markColor = inverted ? '#FFFFFF' : '#8D67B1';
  const leafColor = inverted ? '#C2D8B6' : '#5D8B68';
  const softFill = inverted ? 'rgba(255,255,255,0.14)' : '#EAD6FF';
  const textColor = inverted ? 'text-white' : 'text-[#292A29]';
  const subColor = inverted ? 'text-white/75' : 'text-[#5C5C5C]';

  const wordmarkSize = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-[1.75rem]',
  }[size];

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={px}
        height={px}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Warm protective arched house base */}
        <rect x="4" y="4" width="40" height="40" rx="12" fill={softFill} />
        {/* Gentle pitched roof forming a home silhouette */}
        <path
          d="M11 22.5L24 12L37 22.5"
          stroke={markColor}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Graceful ribbon/embrace arch inside the shelter */}
        <path
          d="M16 35C16 27.5 19.8 23.2 24 23.2C28.2 23.2 32 27.5 32 35"
          stroke={markColor}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Subtle crossing ribbon fold evoking care & hope */}
        <path
          d="M19.5 35C20.5 31 23 28.5 24 23.2C25 28.5 27.5 31 28.5 35"
          stroke={inverted ? '#E4C0F9' : '#B68CD9'}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        {/* Botanical sprout of hope resting gently at the center hearth */}
        <path
          d="M24 21.8C24 18.8 26.2 16.8 29 16.8C29 19.6 27 21.8 24 21.8Z"
          fill={leafColor}
        />
        <path
          d="M24 21.8C24 19.4 22.2 17.8 20 17.8C20 20.1 21.7 21.8 24 21.8Z"
          fill={inverted ? '#B7D38A' : '#85AB7D'}
        />
        {/* Grounded baseline */}
        <path
          d="M14 35H34"
          stroke={markColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeOpacity="0.6"
        />
      </svg>

      {variant === 'horizontal' && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-serif tracking-wide ${wordmarkSize} ${textColor}`}
            style={{ lineHeight: 1.05 }}
          >
            PITA
          </span>
          {showSubtitle && (
            <span className={`text-[11px] font-medium tracking-wide mt-0.5 ${subColor}`}>
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
};
