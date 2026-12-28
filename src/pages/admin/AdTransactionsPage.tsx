import React, { useCallback, useEffect, useState } from 'react';
import { Info, RefreshCw, Search, X } from 'lucide-react';
import { EmptyState, ErrorState, LoadingState } from '../../components/AsyncState';
import { DataPanel } from '../../components/DataPanel';
import { StatusPill } from '../../components/StatusPill';
import { AppConfig } from '../../services/config';
import { transactionRepo } from '../../services/repositories';
import {
  type Transaction,
  type TransactionStatus,
  transactionStatusBadge,
} from '../../types';

export const AdTransactionsPage: React.FC = () => {
  const [items, setItems] = useState<Transaction[]>([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | ''>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [detail, setDetail] = useState<Transaction | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await transactionRepo.getTransactions({
        q: query,
        status: statusFilter,
      });
      setItems(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat transaksi.');
    } finally {
      setLoading(false);
    }
  }, [query, statusFilter]);

  useEffect(() => {
    const t = window.setTimeout(load, 180);
    return () => window.clearTimeout(t);
  }, [load]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Monitoring Transaksi</h1>
          <p className="page-subtitle">Pantau seluruh transaksi penjualan hasil panen.</p>
        </div>
      </div>

      {!AppConfig.useMock && (
        <div className="banner info">
          Endpoint transaksi belum tersedia di backend saat ini. Menampilkan data simulasi sementara.
        </div>
      )}

      <DataPanel
        title="Daftar Transaksi"
        actions={
          <>
            <div className="search-wrap">
              <Search size={16} />
              <input
                type="text"
                className="input"
                placeholder="Cari ID, pembeli, petani, komoditas..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select
              className="select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as TransactionStatus | '')}
            >
              <option value="">Semua status</option>
              <option value="success">Berhasil</option>
              <option value="awaiting_payment">Menunggu bayar</option>
              <option value="failed">Gagal</option>
              <option value="dispute">Sengketa</option>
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
          <EmptyState label="Tidak ada transaksi." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID Transaksi</th>
                  <th>Pembeli</th>
                  <th>Petani</th>
                  <th>Komoditas</th>
                  <th>Nilai</th>
                  <th>Status</th>
                  <th>Waktu</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {items.map((tx) => {
                  const badge = transactionStatusBadge(tx.status);
                  return (
                    <tr key={tx.id}>
                      <td className="mono">{tx.id}</td>
                      <td>{tx.buyer}</td>
                      <td>{tx.farmer}</td>
                      <td>{tx.commodity}</td>
                      <td>
                        <strong>{tx.value}</strong>
                      </td>
                      <td>
                        <StatusPill label={badge.label} variant={badge.variant} />
                      </td>
                      <td>{tx.createdAt}</td>
                      <td>
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => setDetail(tx)}
                          title="Detail"
                        >
                          <Info size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </DataPanel>

      {detail && (
        <div className="modal-overlay" role="dialog" aria-modal="true" onClick={() => setDetail(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Detail Transaksi</h3>
              <button type="button" className="icon-btn" onClick={() => setDetail(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="detail-grid">
              <div className="detail-key">ID</div>
              <div className="detail-val mono">{detail.id}</div>
              <div className="detail-key">Pembeli</div>
              <div className="detail-val">{detail.buyer}</div>
              <div className="detail-key">Petani</div>
              <div className="detail-val">{detail.farmer}</div>
              <div className="detail-key">Komoditas</div>
              <div className="detail-val">{detail.commodity}</div>
              <div className="detail-key">Nilai</div>
              <div className="detail-val">{detail.value}</div>
              <div className="detail-key">Waktu</div>
              <div className="detail-val">{detail.createdAt}</div>
              <div className="detail-key">Status</div>
              <div>
                <StatusPill {...transactionStatusBadge(detail.status)} />
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setDetail(null)}>
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
