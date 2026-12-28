import React from 'react';
import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';

export const LoadingState: React.FC<{ label?: string }> = ({
  label = 'Memuat data...',
}) => (
  <div className="state-box">
    <div className="spinner" />
    <span>{label}</span>
  </div>
);

export const EmptyState: React.FC<{ label?: string }> = ({
  label = 'Tidak ada data yang cocok.',
}) => (
  <div className="state-box">
    <Inbox size={36} />
    <span>{label}</span>
  </div>
);

export const ErrorState: React.FC<{
  message: string;
  onRetry?: () => void;
}> = ({ message, onRetry }) => (
  <div className="state-box">
    <AlertCircle size={36} color="var(--bd-tx)" />
    <span style={{ color: 'var(--bd-tx)' }}>{message}</span>
    {onRetry && (
      <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>
        <RefreshCw size={14} /> Coba lagi
      </button>
    )}
  </div>
);
