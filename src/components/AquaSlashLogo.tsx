import React from 'react';

interface AquaSlashLogoProps {
  size?: number;
}

export const AquaSlashLogo: React.FC<AquaSlashLogoProps> = ({ size = 34 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Aqua Slash logo"
  >
    <defs>
      <linearGradient id="asGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0284C7" />
        <stop offset="100%" stopColor="#06B6D4" />
      </linearGradient>
    </defs>
    <rect width="40" height="40" rx="11" fill="url(#asGrad)" />
    <path
      d="M7 25.5C10.5 22.5 14 22.5 17.5 25.5C21 28.5 24.5 28.5 28 25.5C30 23.8 31.5 23.2 33 23.5"
      stroke="rgba(255,255,255,0.65)"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M7 30.5C10.5 27.5 14 27.5 17.5 30.5C21 33.5 24.5 33.5 28 30.5C30 28.8 31.5 28.2 33 28.5"
      stroke="rgba(255,255,255,0.4)"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M11 26L28.5 9"
      stroke="#FFFFFF"
      strokeWidth="3.6"
      strokeLinecap="round"
    />
    <circle cx="29" cy="18.5" r="2.2" fill="#E0F2FE" />
  </svg>
);
