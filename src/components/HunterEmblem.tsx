import React from 'react';

interface HunterEmblemProps {
  className?: string;
  size?: number;
  rank?: string;
}

export const HunterEmblem: React.FC<HunterEmblemProps> = ({
  className = '',
  size = 40,
  rank = 'E'
}) => {
  const isSS = rank === 'SS';
  const isS = rank === 'S';

  const strokeColor = isSS
    ? '#D4AF37'
    : isS
    ? '#A78BFA'
    : '#8B5CF6';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-300 hover:scale-105 ${className}`}
    >
      <defs>
        <linearGradient id="emblemViolet" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="50%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
        <linearGradient id="emblemGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#FDE047" />
        </linearGradient>
        <filter id="glowEffect" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Hexagonal Outer Shield */}
      <polygon
        points="50,5 90,26 90,74 50,95 10,74 10,26"
        stroke={isSS ? 'url(#emblemGold)' : 'url(#emblemViolet)'}
        strokeWidth="3.5"
        fill="#080B14"
        fillOpacity="0.85"
        filter="url(#glowEffect)"
      />

      {/* Inner Concentric Hexagon */}
      <polygon
        points="50,14 82,32 82,68 50,86 18,68 18,32"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeDasharray="4 2"
        opacity="0.6"
      />

      {/* Stylized Ascendant Blade / Diamond Monogram */}
      <path
        d="M50 20 L68 50 L50 78 L32 50 Z"
        fill={isSS ? 'url(#emblemGold)' : 'url(#emblemViolet)'}
        fillOpacity="0.25"
        stroke={isSS ? '#D4AF37' : '#8B5CF6'}
        strokeWidth="2.5"
      />

      {/* Central Monarch Core */}
      <circle
        cx="50"
        cy="50"
        r="5.5"
        fill={isSS ? '#D4AF37' : '#38BDF8'}
        filter="url(#glowEffect)"
      />

      {/* Dual Vertical Ascendant Energy Lines */}
      <line x1="50" y1="20" x2="50" y2="40" stroke="#F8FAFC" strokeWidth="2" strokeLinecap="round" />
      <line x1="50" y1="60" x2="50" y2="78" stroke="#F8FAFC" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};
