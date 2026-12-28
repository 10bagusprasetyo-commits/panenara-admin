import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtitle: string;
  hero?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtitle,
  hero = false,
}) => (
  <div className={`stat-card${hero ? ' hero' : ''}`}>
    <div className="stat-label">{label}</div>
    <div className="stat-value">{value}</div>
    <div className="stat-sub">{subtitle}</div>
  </div>
);
