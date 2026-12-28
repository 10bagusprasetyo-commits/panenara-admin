import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

export type ConfirmVariant = 'primary' | 'danger' | 'warning';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  variant?: ConfirmVariant;
  requireNote?: boolean;
  noteLabel?: string;
  notePlaceholder?: string;
  noteRequired?: boolean;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: (note: string) => void | Promise<void>;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  message,
  confirmLabel,
  variant = 'primary',
  requireNote = false,
  noteLabel = 'Catatan',
  notePlaceholder = 'Tulis catatan...',
  noteRequired = false,
  loading = false,
  onCancel,
  onConfirm,
}) => {
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setNote('');
      setError(null);
    }
  }, [open]);

  if (!open) return null;

  const btnClass =
    variant === 'danger' ? 'btn btn-danger' : 'btn btn-primary';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (requireNote && noteRequired && !note.trim()) {
      setError(`${noteLabel} wajib diisi.`);
      return;
    }
    setError(null);
    onConfirm(note.trim());
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" onClick={loading ? undefined : onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <form onSubmit={handleSubmit}>
          <div className="modal-header">
            <h3 className="modal-title">{title}</h3>
            <button
              type="button"
              className="icon-btn"
              onClick={onCancel}
              disabled={loading}
              aria-label="Tutup"
            >
              <X size={18} />
            </button>
          </div>

          <p style={{ margin: '0 0 12px', color: 'var(--mut)' }}>{message}</p>

          {requireNote && (
            <div className="field">
              <label>
                {noteLabel}
                {noteRequired ? ' *' : ''}
              </label>
              <textarea
                className="textarea"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={notePlaceholder}
                disabled={loading}
                autoFocus
              />
              {error && <div className="field-error">{error}</div>}
            </div>
          )}

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={onCancel}
              disabled={loading}
            >
              Batal
            </button>
            <button type="submit" className={btnClass} disabled={loading}>
              {loading && <span className="spinner sm" />}
              {confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
