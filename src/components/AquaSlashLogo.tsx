import React from 'react';

interface AquaSlashLogoProps {
  size?: number;
  src?: string;
}

export const AquaSlashLogo: React.FC<AquaSlashLogoProps> = ({
  size = 38,
  src = './aqua-slash-logo.png',
}) => (
  <span
    className="as-logo-badge"
    style={{ width: size, height: size }}
    aria-label="Aqua Slash logo"
  >
    <img src={src} alt="Aqua Slash" />
  </span>
);
