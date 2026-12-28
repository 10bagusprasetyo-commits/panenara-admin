import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import { EmptyState, ErrorState, LoadingState } from '../../components/AsyncState';
import { DataPanel } from '../../components/DataPanel';
import { StatusPill } from '../../components/StatusPill';
import { auditLogRepo } from '../../services/repositories';
import type { AuditLog } from '../../types';

const MODULES = ['Verifikasi', 'Pengaturan', 'Pengguna', 'Laporan', 'Sistem', 'Autentikasi', 'Admin', 'Pengaduan'];

export const SaLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [query, setQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await auditLogRepo.getLogs({
        page,
        pageSize,
        module: moduleFilter,
        q: query,
      });
      setLogs(res.data);
      setTotal(res.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat log aktivitas.');
    } finally {
      setLoading(false);
    }
  }, [page, moduleFilter, query]);

  useEffect(() => {
    const t = window.setTimeout(load, 180);
    return () => window.clearTimeout(t);
  }, [load]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Log Aktivitas</h1>
          <p className="page-subtitle">
            Rekam jejak seluruh aksi administratif dan keamanan di sistem Panenara.
          </p>
        </div>
      </div>

      <DataPanel
        title="Audit Logs"
        actions={
          <>
            <div className="search-wrap">
              <Search size={16} />
              <input
                type="text"
                className="input"
                placeholder="Cari aktor atau aktivitas..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <select
              className="select"
              value={moduleFilter}
              onChange={(e) => {
                setModuleFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Semua modul</option>
              {MODULES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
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
        ) : logs.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Waktu</th>
                    <th>Aktor</th>
                    <th>Aktivitas</th>
                    <th>Modul</th>
                    <th>Alamat IP</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((l) => (
                    <tr key={l.id}>
                      <td>{l.timestamp}</td>
                      <td>
                        <strong>{l.actor}</strong>
                      </td>
                      <td>{l.action}</td>
                      <td>
                        <StatusPill
                          label={l.module}
                          variant={
                            l.module === 'Autentikasi'
                              ? 'bd'
                              : l.module === 'Pengaturan'
                              ? 'wn'
                              : 'ok'
                          }
                        />
                      </td>
                      <td className="mono">{l.ip}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pagination">
              <span>
                Menampilkan {logs.length} dari {total} log
              </span>
              <div className="pagination-btns">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Sebelumnya
                </button>
                <span>
                  Halaman {page} / {totalPages}
                </span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Berikutnya
                </button>
              </div>
            </div>
          </>
        )}
      </DataPanel>
    </div>
  );
};
