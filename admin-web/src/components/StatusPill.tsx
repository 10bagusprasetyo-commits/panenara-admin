import React from 'react';
import type { PillVariant } from '../types';

interface StatusPillProps {
  label: string;
  variant: PillVariant;
}

export const StatusPill: React.FC<StatusPillProps> = ({ label, variant }) => (
  <span className={`pill ${variant}`}>{label}</span>
);
