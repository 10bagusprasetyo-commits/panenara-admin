import React from 'react';

interface AvatarInitialsProps {
  name: string;
  size?: number;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'P';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export const AvatarInitials: React.FC<AvatarInitialsProps> = ({
  name,
  size = 36,
}) => (
  <div
    className="avatar"
    style={{ width: size, height: size, fontSize: Math.max(11, Math.round(size * 0.36)) }}
  >
    {getInitials(name)}
  </div>
);
