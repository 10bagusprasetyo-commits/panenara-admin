import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import { EmptyState, ErrorState, LoadingState } from '../../components/AsyncState';
import { AvatarInitials } from '../../components/AvatarInitials';
import { DataPanel } from '../../components/DataPanel';
import { StatusPill } from '../../components/StatusPill';
import { userRepo } from '../../services/repositories';
import { type AppRole, type AppUser, roleLabel, userStatusBadge } from '../../types';

export const AdUsersPage: React.FC = () => {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<AppRole | ''>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await userRepo.getAdminUsers({
        q: query,
        role: roleFilter,
        pageSize: 100,
      });
      setUsers(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data pengguna.');
    } finally {
      setLoading(false);
    }
  }, [query, roleFilter]);

  useEffect(() => {
    const t = window.setTimeout(load, 180);
    return () => window.clearTimeout(t);
  }, [load]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Data Pengguna</h1>
          <p className="page-subtitle">
            Direktori pengguna Panenara dari backend (hanya baca untuk Admin).
          </p>
        </div>
      </div>

      <DataPanel
        title={`Daftar Pengguna (${users.length})`}
        actions={
          <>
            <div className="search-wrap">
              <Search size={16} />
              <input
                type="text"
                className="input"
                placeholder="Cari nama, email, atau no. HP..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select
              className="select"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as AppRole | '')}
            >
              <option value="">Semua peran</option>
              <option value="petani">Petani</option>
              <option value="pembeli">Pembeli</option>
              <option value="pengamat">Pengamat</option>
              <option value="admin">Admin</option>
              <option value="super_admin">Super Admin</option>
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
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nama</th>
                  <th>Email</th>
                  <th>No. HP</th>
                  <th>Peran</th>
                  <th>Skor Kredit</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Bergabung</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const badge = userStatusBadge(u.status);
                  return (
                    <tr key={u.id}>
                      <td className="mono">#{u.id}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <AvatarInitials name={u.name} size={32} />
                          <strong>{u.name}</strong>
                        </div>
                      </td>
                      <td>{u.email ?? '-'}</td>
                      <td>{u.phone ?? '-'}</td>
                      <td>{roleLabel(u.role)}</td>
                      <td>{u.creditScore ?? '-'}</td>
                      <td>
                        {u.ratingAvg ? `${u.ratingAvg} (${u.ratingCount ?? 0})` : '-'}
                      </td>
                      <td>
                        <StatusPill label={badge.label} variant={badge.variant} />
                      </td>
                      <td>{u.joinedAt}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </DataPanel>
    </div>
  );
};
