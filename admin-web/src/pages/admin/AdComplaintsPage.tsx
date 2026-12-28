import React, { useCallback, useEffect, useState } from 'react';
import { ExternalLink, RefreshCw, Search, Send, X } from 'lucide-react';
import { EmptyState, ErrorState, LoadingState } from '../../components/AsyncState';
import { DataPanel } from '../../components/DataPanel';
import { StatusPill } from '../../components/StatusPill';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { AppConfig } from '../../services/config';
import { complaintRepo } from '../../services/repositories';
import {
  type Complaint,
  type ComplaintPriority,
  complaintPriorityBadge,
  type ComplaintStatus,
  complaintStatusBadge,
} from '../../types';

export const AdComplaintsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState<Complaint[]>([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | ''>('');
  const [priorityFilter, setPriorityFilter] = useState<ComplaintPriority | ''>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selected, setSelected] = useState<Complaint | null>(null);
  const [replyText, setReplyText] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await complaintRepo.getComplaints({
        q: query,
        status: statusFilter,
        priority: priorityFilter,
      });
      setItems(res.data);
      setSelected((prev) =>
        prev ? res.data.find((c) => c.id === prev.id) ?? prev : null,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat pengaduan.');
    } finally {
      setLoading(false);
    }
  }, [query, statusFilter, priorityFilter]);

  useEffect(() => {
    const t = window.setTimeout(load, 180);
    return () => window.clearTimeout(t);
  }, [load]);

  const handleUpdate = async (patch: {
    status?: ComplaintStatus;
    priority?: ComplaintPriority;
  }) => {
    if (!selected) return;
    setBusy(true);
    try {
      const updated = await complaintRepo.updateComplaint(selected.id, patch);
      setSelected(updated);
      showToast(`Pengaduan ${selected.id} diperbarui.`);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal memperbarui pengaduan.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !replyText.trim()) return;
    setBusy(true);
    try {
      const reply = await complaintRepo.addReply(
        selected.id,
        replyText.trim(),
        user?.name ?? 'Admin',
      );
      setSelected({ ...selected, replies: [...selected.replies, reply] });
      setReplyText('');
      showToast('Balasan terkirim.');
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal mengirim balasan.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Pengaduan Pengguna</h1>
          <p className="page-subtitle">
            Tinjau dan tindak lanjuti pengaduan dari petani, pembeli, dan pengamat.
          </p>
        </div>
      </div>

      {!AppConfig.useMock && (
        <div className="banner info">
          Endpoint pengaduan belum tersedia di backend saat ini. Menampilkan data simulasi sementara.
        </div>
      )}

      <DataPanel
        title="Daftar Pengaduan"
        actions={
          <>
            <div className="search-wrap">
              <Search size={16} />
              <input
                type="text"
                className="input"
                placeholder="Cari ID atau ringkasan..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select
              className="select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ComplaintStatus | '')}
            >
              <option value="">Semua status</option>
              <option value="open">Terbuka</option>
              <option value="in_progress">Diproses</option>
              <option value="resolved">Selesai</option>
              <option value="escalated">Eskalasi</option>
            </select>
            <select
              className="select"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as ComplaintPriority | '')}
            >
              <option value="">Semua prioritas</option>
              <option value="high">Tinggi</option>
              <option value="medium">Sedang</option>
              <option value="low">Rendah</option>
            </select>
            <button type="button" className="icon-btn bordered" onClick={load} title="Muat ulang">
              <RefreshCw size={16} />
            </button>
          </>
        }
      >
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : items.length === 0 ? (
          <EmptyState label="Tidak ada pengaduan." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Pelapor</th>
                  <th>Kategori</th>
                  <th>Ringkasan</th>
                  <th>Prioritas</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {items.map((c) => (
                  <tr key={c.id}>
                    <td className="mono">{c.id}</td>
                    <td>{c.reporterRole}</td>
                    <td>{c.category}</td>
                    <td>{c.summary}</td>
                    <td>
                      <StatusPill {...complaintPriorityBadge(c.priority)} />
                    </td>
                    <td>
                      <StatusPill {...complaintStatusBadge(c.status)} />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => {
                          setSelected(c);
                          setReplyText('');
                        }}
                      >
                        <ExternalLink size={14} /> Tangani
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DataPanel>

      {selected && (
        <div className="modal-overlay" role="dialog" aria-modal="true" onClick={() => setSelected(null)}>
          <div className="modal wide" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Pengaduan {selected.id}</h3>
              <button type="button" className="icon-btn" onClick={() => setSelected(null)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              <StatusPill {...complaintPriorityBadge(selected.priority)} />
              <StatusPill {...complaintStatusBadge(selected.status)} />
              <span className="pill mt">Pelapor: {selected.reporterRole}</span>
              <span className="pill mt">{selected.category}</span>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--mut)', marginBottom: 4 }}>
                Ringkasan
              </div>
              <div style={{ fontSize: 14.5 }}>{selected.summary}</div>
            </div>

            <div className="two-col" style={{ marginBottom: 16 }}>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Ubah Status</label>
                <select
                  className="select"
                  style={{ width: '100%' }}
                  disabled={busy}
                  value={selected.status}
                  onChange={(e) =>
                    handleUpdate({ status: e.target.value as ComplaintStatus })
                  }
                >
                  <option value="open">Terbuka</option>
                  <option value="in_progress">Diproses</option>
                  <option value="resolved">Selesai</option>
                  <option value="escalated">Eskalasi</option>
                </select>
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Ubah Prioritas</label>
                <select
                  className="select"
                  style={{ width: '100%' }}
                  disabled={busy}
                  value={selected.priority}
                  onChange={(e) =>
                    handleUpdate({ priority: e.target.value as ComplaintPriority })
                  }
                >
                  <option value="low">Rendah</option>
                  <option value="medium">Sedang</option>
                  <option value="high">Tinggi</option>
                </select>
              </div>
            </div>

            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
                Riwayat Balasan ({selected.replies.length})
              </div>
              <div style={{ maxHeight: 200, overflowY: 'auto' }}>
                {selected.replies.length === 0 ? (
                  <div style={{ color: 'var(--mut)', fontSize: 13, padding: '12px 0' }}>
                    Belum ada balasan.
                  </div>
                ) : (
                  selected.replies.map((r) => (
                    <div className="reply-bubble" key={r.id}>
                      <div className="reply-meta">
                        <strong>{r.author}</strong>
                        <span style={{ color: 'var(--mut)' }}>{r.createdAt}</span>
                      </div>
                      <div>{r.body}</div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <form onSubmit={handleReply} style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
              <textarea
                className="textarea"
                style={{ minHeight: 60 }}
                placeholder="Tulis balasan untuk pelapor..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                disabled={busy}
              />
              <button type="submit" className="btn btn-primary" disabled={busy || !replyText.trim()}>
                <Send size={15} /> Kirim
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
