import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import { EmptyState, ErrorState, LoadingState } from '../../components/AsyncState';
import { AvatarInitials } from '../../components/AvatarInitials';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataPanel } from '../../components/DataPanel';
import { StatCard } from '../../components/StatCard';
import { StatusPill } from '../../components/StatusPill';
import { useToast } from '../../contexts/ToastContext';
import { userRepo } from '../../services/repositories';
import {
  type AppRole,
  type AppUser,
  roleLabel,
  userStatusBadge,
} from '../../types';

export const SaUsersPage: React.FC = () => {
  const { showToast } = useToast();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<AppRole | ''>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [target, setTarget] = useState<AppUser | null>(null);
  const [acting, setActing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await userRepo.getUsers({ page, pageSize, q: query, role: roleFilter });
      setUsers(res.data);
      setTotal(res.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat pengguna.');
    } finally {
      setLoading(false);
    }
  }, [page, query, roleFilter]);

  useEffect(() => {
    const t = window.setTimeout(load, 180);
    return () => window.clearTimeout(t);
  }, [load]);

  const handleConfirmStatus = async () => {
    if (!target) return;
    setActing(true);
    const nextStatus = target.status === 'suspended' ? 'active' : 'suspended';
    try {
      await userRepo.setUserStatus(target.id, nextStatus);
      showToast(
        nextStatus === 'suspended'
          ? `${target.name} ditangguhkan.`
          : `${target.name} diaktifkan kembali.`,
      );
      setTarget(null);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal mengubah status.', 'error');
    } finally {
      setActing(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manajemen Pengguna</h1>
          <p className="page-subtitle">
            Kelola seluruh akun petani, pembeli, dan pengamat di platform Panenara.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard label="Petani" value="4.120" subtitle="318 menunggu verifikasi" hero />
        <StatCard label="Pembeli" value="2.860" subtitle="Grosir & industri" />
        <StatCard label="Pengamat" value="5.500" subtitle="Belum berinvestasi" />
        <StatCard label="Ditangguhkan" value="37" subtitle="Perlu ditinjau" />
      </div>

      <DataPanel
        title="Daftar Pengguna"
        actions={
          <>
            <div className="search-wrap">
              <Search size={16} />
              <input
                type="text"
                className="input"
                placeholder="Cari nama atau wilayah..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <select
              className="select"
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value as AppRole | '');
                setPage(1);
              }}
            >
              <option value="">Semua peran</option>
              <option value="petani">Petani</option>
              <option value="pembeli">Pembeli</option>
              <option value="pengamat">Pengamat</option>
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
        ) : users.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Pengguna</th>
                    <th>Peran</th>
                    <th>Wilayah</th>
                    <th>Bergabung</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const badge = userStatusBadge(u.status);
                    return (
                      <tr key={u.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <AvatarInitials name={u.name} size={32} />
                            <strong>{u.name}</strong>
                          </div>
                        </td>
                        <td>{roleLabel(u.role)}</td>
                        <td>{u.region}</td>
                        <td>{u.joinedAt}</td>
                        <td>
                          <StatusPill label={badge.label} variant={badge.variant} />
                        </td>
                        <td>
                          <button
                            type="button"
                            className={
                              u.status === 'suspended'
                                ? 'btn btn-outline btn-sm'
                                : 'btn btn-danger-outline btn-sm'
                            }
                            onClick={() => setTarget(u)}
                          >
                            {u.status === 'suspended' ? 'Aktifkan' : 'Tangguhkan'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="pagination">
              <span>
                Menampilkan {users.length} dari {total} pengguna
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

      <ConfirmDialog
        open={Boolean(target)}
        title={target?.status === 'suspended' ? 'Aktifkan Pengguna?' : 'Tangguhkan Pengguna?'}
        message={
          target?.status === 'suspended'
            ? `Akun ${target.name} akan diaktifkan kembali.`
            : `Akun ${target?.name} akan ditangguhkan sementara.`
        }
        confirmLabel={target?.status === 'suspended' ? 'Aktifkan' : 'Tangguhkan'}
        variant={target?.status === 'suspended' ? 'primary' : 'danger'}
        loading={acting}
        onCancel={() => setTarget(null)}
        onConfirm={handleConfirmStatus}
      />
    </div>
  );
};
