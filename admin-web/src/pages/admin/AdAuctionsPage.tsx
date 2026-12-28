import React, { useCallback, useEffect, useState } from 'react';
import { Info, RefreshCw, Search, X } from 'lucide-react';
import { EmptyState, ErrorState, LoadingState } from '../../components/AsyncState';
import { DataPanel } from '../../components/DataPanel';
import { StatusPill } from '../../components/StatusPill';
import { AppConfig } from '../../services/config';
import { auctionRepo } from '../../services/repositories';
import {
  type Auction,
  type AuctionStatus,
  auctionStatusBadge,
} from '../../types';

export const AdAuctionsPage: React.FC = () => {
  const [items, setItems] = useState<Auction[]>([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<AuctionStatus | ''>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [detail, setDetail] = useState<Auction | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await auctionRepo.getAuctions({ q: query, status: statusFilter });
      setItems(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data lelang.');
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
          <h1 className="page-title">Monitoring Lelang</h1>
          <p className="page-subtitle">
            Pantau seluruh lelang panen yang berjalan maupun selesai.
          </p>
        </div>
      </div>

      {!AppConfig.useMock && (
        <div className="banner info">
          Endpoint lelang belum tersedia di backend saat ini. Menampilkan data simulasi sementara.
        </div>
      )}

      <DataPanel
        title="Daftar Lelang"
        actions={
          <>
            <div className="search-wrap">
              <Search size={16} />
              <input
                type="text"
                className="input"
                placeholder="Cari judul lelang atau petani..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select
              className="select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as AuctionStatus | '')}
            >
              <option value="">Semua status</option>
              <option value="active_bidding">Sedang ditawar</option>
              <option value="awaiting_payment">Menunggu pembayaran</option>
              <option value="ended">Selesai</option>
              <option value="cancelled">Dibatalkan</option>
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
          <EmptyState label="Tidak ada lelang." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Judul Lelang</th>
                  <th>Petani</th>
                  <th>Penawaran Tertinggi</th>
                  <th>Penawar</th>
                  <th>Berakhir</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {items.map((a) => {
                  const badge = auctionStatusBadge(a.status);
                  return (
                    <tr key={a.id}>
                      <td className="mono">{a.id}</td>
                      <td>
                        <strong>{a.title}</strong>
                      </td>
                      <td>{a.farmer}</td>
                      <td>{a.highestBid}</td>
                      <td>{a.bidCount}</td>
                      <td>{a.endsAt}</td>
                      <td>
                        <StatusPill label={badge.label} variant={badge.variant} />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => setDetail(a)}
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
              <h3 className="modal-title">Detail Lelang</h3>
              <button type="button" className="icon-btn" onClick={() => setDetail(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="detail-grid">
              <div className="detail-key">ID</div>
              <div className="detail-val mono">{detail.id}</div>
              <div className="detail-key">Judul</div>
              <div className="detail-val">{detail.title}</div>
              <div className="detail-key">Petani</div>
              <div className="detail-val">{detail.farmer}</div>
              <div className="detail-key">Penawaran Tertinggi</div>
              <div className="detail-val">{detail.highestBid}</div>
              <div className="detail-key">Jumlah Penawar</div>
              <div className="detail-val">{detail.bidCount}</div>
              <div className="detail-key">Berakhir</div>
              <div className="detail-val">{detail.endsAt}</div>
              <div className="detail-key">Status</div>
              <div>
                <StatusPill {...auctionStatusBadge(detail.status)} />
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
