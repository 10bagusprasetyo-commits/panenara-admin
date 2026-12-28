import React, { useCallback, useEffect, useState } from 'react';
import { Check, Edit3, Eye, RefreshCw, Search, X } from 'lucide-react';
import { EmptyState, ErrorState, LoadingState } from '../../components/AsyncState';
import { AvatarInitials } from '../../components/AvatarInitials';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataPanel } from '../../components/DataPanel';
import { StatCard } from '../../components/StatCard';
import { StatusPill } from '../../components/StatusPill';
import { useToast } from '../../contexts/ToastContext';
import { AppConfig } from '../../services/config';
import { verificationRepo } from '../../services/repositories';
import {
  type FarmerVerification,
  type VerificationStatus,
  verificationStatusBadge,
} from '../../types';

type VerAction =
  | { type: 'approve'; item: FarmerVerification }
  | { type: 'revision'; item: FarmerVerification }
  | { type: 'reject'; item: FarmerVerification };

export const AdVerificationPage: React.FC = () => {
  const { showToast } = useToast();
  const [allItems, setAllItems] = useState<FarmerVerification[]>([]);
  const [items, setItems] = useState<FarmerVerification[]>([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<VerificationStatus | ''>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [detail, setDetail] = useState<FarmerVerification | null>(null);
  const [action, setAction] = useState<VerAction | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [allRes, filteredRes] = await Promise.all([
        verificationRepo.getVerifications({ pageSize: 200 }),
        verificationRepo.getVerifications({
          q: query,
          status: statusFilter,
          pageSize: 200,
        }),
      ]);
      setAllItems(allRes.data);
      setItems(filteredRes.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat antrean verifikasi.');
    } finally {
      setLoading(false);
    }
  }, [query, statusFilter]);

  useEffect(() => {
    const t = window.setTimeout(load, 180);
    return () => window.clearTimeout(t);
  }, [load]);

  const handleConfirm = async (note: string) => {
    if (!action) return;
    setSubmitting(true);
    try {
      if (action.type === 'approve') {
        await verificationRepo.approve(action.item.id, note);
        showToast(`${action.item.farmerName} berhasil diverifikasi.`);
      } else if (action.type === 'revision') {
        await verificationRepo.requestRevision(action.item.id, note);
        showToast(`Permintaan perbaikan dikirim ke ${action.item.farmerName}.`);
      } else {
        await verificationRepo.reject(action.item.id, note);
        showToast(`Pengajuan ${action.item.farmerName} ditolak.`);
      }
      setAction(null);
      setDetail(null);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Aksi gagal.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const countWaiting = allItems.filter((i) => i.status === 'waiting').length;
  const countVerified = allItems.filter((i) => i.status === 'verified').length;
  const countRejected = allItems.filter((i) => i.status === 'rejected').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Verifikasi Petani</h1>
          <p className="page-subtitle">
            Tinjau pengajuan KTP, selfie, dan dokumen lahan petani untuk mengaktifkan akun lelang.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard label="Menunggu" value={countWaiting} subtitle="Perlu ditinjau" hero />
        <StatCard label="Total Pengajuan" value={allItems.length} subtitle="Dari database" />
        <StatCard label="Terverifikasi" value={countVerified} subtitle="Disetujui admin" />
        <StatCard label="Ditolak" value={countRejected} subtitle="Tidak lolos" />
      </div>

      <DataPanel
        title="Antrean Verifikasi"
        actions={
          <>
            <div className="search-wrap">
              <Search size={16} />
              <input
                type="text"
                className="input"
                placeholder="Cari petani, email, atau alamat..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select
              className="select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as VerificationStatus | '')}
            >
              <option value="">Semua status</option>
              <option value="waiting">Menunggu</option>
              {AppConfig.useMock && <option value="needs_revision">Perlu perbaikan</option>}
              <option value="verified">Terverifikasi</option>
              <option value="rejected">Ditolak</option>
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
          <EmptyState label="Belum ada pengajuan verifikasi yang cocok." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Petani</th>
                  <th>Alamat / Lokasi</th>
                  <th>Waktu Ajuan</th>
                  <th>Status</th>
                  <th>Catatan</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {items.map((v) => {
                  const badge = verificationStatusBadge(v.status);
                  const canAct = v.status === 'waiting' || v.status === 'needs_revision';
                  return (
                    <tr key={v.id}>
                      <td className="mono">#{v.id}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <AvatarInitials name={v.farmerName} size={32} />
                          <div>
                            <strong>{v.farmerName}</strong>
                            {v.email && (
                              <div style={{ fontSize: 12, color: 'var(--mut)' }}>{v.email}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td style={{ maxWidth: 220 }}>{v.location}</td>
                      <td>{v.submittedAt}</td>
                      <td>
                        <StatusPill label={badge.label} variant={badge.variant} />
                      </td>
                      <td style={{ color: 'var(--mut)', maxWidth: 200 }}>
                        {v.reviewNote ?? '-'}
                      </td>
                      <td>
                        <div className="actions-cell">
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => setDetail(v)}
                            title="Lihat detail"
                          >
                            <Eye size={16} />
                          </button>
                          {canAct && (
                            <>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => setAction({ type: 'approve', item: v })}
                              >
                                <Check size={14} /> Setujui
                              </button>
                              {AppConfig.useMock && (
                                <button
                                  type="button"
                                  className="btn btn-warning-outline btn-sm"
                                  onClick={() => setAction({ type: 'revision', item: v })}
                                >
                                  <Edit3 size={14} /> Perbaikan
                                </button>
                              )}
                              <button
                                type="button"
                                className="btn btn-danger-outline btn-sm"
                                onClick={() => setAction({ type: 'reject', item: v })}
                              >
                                <X size={14} /> Tolak
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </DataPanel>

      {/* Modal Detail Pengajuan */}
      {detail && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={() => setDetail(null)}
        >
          <div className="modal wide" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Detail Pengajuan #{detail.id}</h3>
              <button type="button" className="icon-btn" onClick={() => setDetail(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="detail-grid" style={{ marginBottom: 16 }}>
              <div className="detail-key">Nama Petani</div>
              <div className="detail-val">{detail.farmerName}</div>
              {detail.email && (
                <>
                  <div className="detail-key">Email</div>
                  <div className="detail-val">{detail.email}</div>
                </>
              )}
              {detail.phone && (
                <>
                  <div className="detail-key">No. HP</div>
                  <div className="detail-val">{detail.phone}</div>
                </>
              )}
              <div className="detail-key">Alamat / Lokasi</div>
              <div className="detail-val">{detail.location}</div>
              <div className="detail-key">Waktu Ajuan</div>
              <div className="detail-val">{detail.submittedAt}</div>
              <div className="detail-key">Status</div>
              <div>
                <StatusPill {...verificationStatusBadge(detail.status)} />
              </div>
              {detail.reviewNote && (
                <>
                  <div className="detail-key">Catatan Admin</div>
                  <div className="detail-val">{detail.reviewNote}</div>
                </>
              )}
              {detail.verifiedAt && (
                <>
                  <div className="detail-key">Diproses pada</div>
                  <div className="detail-val">{detail.verifiedAt}</div>
                </>
              )}
              {detail.ktpFilePath && (
                <>
                  <div className="detail-key">File KTP</div>
                  <div className="detail-val mono" style={{ wordBreak: 'break-all' }}>
                    {detail.ktpFilePath}
                  </div>
                </>
              )}
              {detail.selfieFilePath && (
                <>
                  <div className="detail-key">File Selfie</div>
                  <div className="detail-val mono" style={{ wordBreak: 'break-all' }}>
                    {detail.selfieFilePath}
                  </div>
                </>
              )}
              {detail.lahanFilePath && (
                <>
                  <div className="detail-key">File Bukti Lahan</div>
                  <div className="detail-val mono" style={{ wordBreak: 'break-all' }}>
                    {detail.lahanFilePath}
                  </div>
                </>
              )}
              {detail.npwpFilePath && (
                <>
                  <div className="detail-key">File NPWP</div>
                  <div className="detail-val mono" style={{ wordBreak: 'break-all' }}>
                    {detail.npwpFilePath}
                  </div>
                </>
              )}
            </div>

            {!AppConfig.useMock && detail.ktpFilePath && (
              <div className="banner info">
                Catatan: Backend saat ini menyimpan path file lokal di <code>storage/verifikasi/</code> dan belum menyediakan endpoint unduh/preview file statis.
              </div>
            )}

            <div className="modal-actions">
              {(detail.status === 'waiting' || detail.status === 'needs_revision') && (
                <>
                  <button
                    type="button"
                    className="btn btn-danger-outline"
                    onClick={() => setAction({ type: 'reject', item: detail })}
                  >
                    Tolak
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setAction({ type: 'approve', item: detail })}
                  >
                    Setujui
                  </button>
                </>
              )}
              <button type="button" className="btn btn-outline" onClick={() => setDetail(null)}>
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(action)}
        title={
          action?.type === 'approve'
            ? 'Setujui Verifikasi Petani?'
            : action?.type === 'revision'
            ? 'Minta Perbaikan Dokumen'
            : 'Tolak Verifikasi Petani'
        }
        message={
          action?.type === 'approve'
            ? `Aktifkan akun petani ${action.item.farmerName}?`
            : action?.type === 'revision'
            ? `Kirim catatan perbaikan dokumen untuk ${action.item.farmerName}.`
            : `Berikan alasan penolakan untuk ${action?.item.farmerName}.`
        }
        confirmLabel={
          action?.type === 'approve'
            ? 'Setujui'
            : action?.type === 'revision'
            ? 'Kirim Permintaan'
            : 'Tolak'
        }
        variant={action?.type === 'reject' ? 'danger' : 'primary'}
        requireNote
        noteRequired={action?.type === 'revision' || action?.type === 'reject'}
        noteLabel={
          action?.type === 'approve'
            ? 'Catatan (opsional)'
            : action?.type === 'revision'
            ? 'Catatan perbaikan'
            : 'Alasan penolakan'
        }
        notePlaceholder={
          action?.type === 'approve'
            ? 'Contoh: Dokumen lengkap dan valid.'
            : action?.type === 'revision'
            ? 'Contoh: Foto KTP kurang jelas, harap unggah ulang.'
            : 'Contoh: Data tidak sesuai dengan dokumen resmi.'
        }
        loading={submitting}
        onCancel={() => setAction(null)}
        onConfirm={handleConfirm}
      />
    </div>
  );
};
