import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { EmptyState, ErrorState, LoadingState } from '../../components/AsyncState';
import { AvatarInitials } from '../../components/AvatarInitials';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataPanel } from '../../components/DataPanel';
import { StatusPill } from '../../components/StatusPill';
import { useToast } from '../../contexts/ToastContext';
import { adminMgmtRepo } from '../../services/repositories';
import { type AdminAccount, userStatusBadge } from '../../types';

export const SaManageAdminsPage: React.FC = () => {
  const { showToast } = useToast();
  const [admins, setAdmins] = useState<AdminAccount[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [addOpen, setAddOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'admin' as 'admin' | 'super_admin',
    access: 'Verifikasi & pengaduan',
    password: '',
  });
  const [formError, setFormError] = useState<string | null>(null);

  const [toggleTarget, setToggleTarget] = useState<AdminAccount | null>(null);
  const [toggling, setToggling] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminMgmtRepo.getAdmins({ q: query });
      setAdmins(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data admin.');
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    const t = window.setTimeout(load, 180);
    return () => window.clearTimeout(t);
  }, [load]);

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || form.password.length < 6) {
      setFormError('Nama, email, dan kata sandi (min. 6 karakter) wajib diisi.');
      return;
    }
    setSubmitting(true);
    setFormError(null);
    try {
      await adminMgmtRepo.createAdmin(form);
      showToast(`Admin ${form.name} berhasil ditambahkan.`);
      setAddOpen(false);
      setForm({
        name: '',
        email: '',
        role: 'admin',
        access: 'Verifikasi & pengaduan',
        password: '',
      });
      await load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal menambahkan admin.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!toggleTarget) return;
    setToggling(true);
    const nextStatus = toggleTarget.status === 'active' ? 'inactive' : 'active';
    try {
      await adminMgmtRepo.setAdminStatus(toggleTarget.id, nextStatus);
      showToast(
        nextStatus === 'active'
          ? `${toggleTarget.name} diaktifkan kembali.`
          : `${toggleTarget.name} telah dinonaktifkan.`,
      );
      setToggleTarget(null);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal mengubah status.', 'error');
    } finally {
      setToggling(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manajemen Admin</h1>
          <p className="page-subtitle">
            Kelola akun Super Admin dan Admin operasional beserta tingkat aksesnya.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setFormError(null);
            setAddOpen(true);
          }}
        >
          <Plus size={16} /> Tambah Admin
        </button>
      </div>

      <div className="role-cards">
        <div className="role-card">
          <h3>Super Admin</h3>
          <p>Akses penuh ke manajemen admin, pengaturan sistem, laporan keseluruhan, dan log aktivitas.</p>
        </div>
        <div className="role-card">
          <h3>Admin Operasional</h3>
          <p>Menangani verifikasi petani, monitoring transaksi & lelang, serta pengaduan pengguna.</p>
        </div>
      </div>

      <DataPanel
        title="Daftar Akun Admin"
        actions={
          <div className="search-wrap">
            <Search size={16} />
            <input
              type="text"
              className="input"
              placeholder="Cari nama atau email..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        }
      >
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : admins.length === 0 ? (
          <EmptyState label="Tidak ada akun admin ditemukan." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Email</th>
                  <th>Peran</th>
                  <th>Hak Akses</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {admins.map((a) => {
                  const badge = userStatusBadge(a.status);
                  return (
                    <tr key={a.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <AvatarInitials name={a.name} size={32} />
                          <strong>{a.name}</strong>
                        </div>
                      </td>
                      <td>{a.email}</td>
                      <td>{a.role === 'super_admin' ? 'Super Admin' : 'Admin'}</td>
                      <td>{a.access}</td>
                      <td>
                        <StatusPill label={badge.label} variant={badge.variant} />
                      </td>
                      <td>
                        <button
                          type="button"
                          className={
                            a.status === 'active'
                              ? 'btn btn-danger-outline btn-sm'
                              : 'btn btn-outline btn-sm'
                          }
                          onClick={() => setToggleTarget(a)}
                        >
                          {a.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}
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

      {/* Modal Tambah Admin */}
      {addOpen && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={submitting ? undefined : () => setAddOpen(false)}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={handleAddAdmin}>
              <div className="modal-header">
                <h3 className="modal-title">Tambah Akun Admin</h3>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setAddOpen(false)}
                  disabled={submitting}
                  aria-label="Tutup"
                >
                  <X size={18} />
                </button>
              </div>

              {formError && <div className="banner error">{formError}</div>}

              <div className="field">
                <label>Nama lengkap</label>
                <input
                  className="input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Contoh: Andi Wijaya"
                />
              </div>

              <div className="field">
                <label>Email</label>
                <input
                  type="email"
                  className="input"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="andi@panenara.id"
                />
              </div>

              <div className="field">
                <label>Peran</label>
                <select
                  className="select"
                  style={{ width: '100%' }}
                  value={form.role}
                  onChange={(e) =>
                    setForm({ ...form, role: e.target.value as 'admin' | 'super_admin' })
                  }
                >
                  <option value="admin">Admin Operasional</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>

              <div className="field">
                <label>Tingkat akses</label>
                <select
                  className="select"
                  style={{ width: '100%' }}
                  value={form.access}
                  onChange={(e) => setForm({ ...form, access: e.target.value })}
                >
                  <option value="Akses penuh">Akses penuh</option>
                  <option value="Verifikasi & pengaduan">Verifikasi & pengaduan</option>
                  <option value="Transaksi & lelang">Transaksi & lelang</option>
                  <option value="Hanya baca">Hanya baca</option>
                  <option value="Terbatas">Terbatas</option>
                </select>
              </div>

              <div className="field">
                <label>Kata sandi awal</label>
                <input
                  type="password"
                  className="input"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Minimal 6 karakter"
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setAddOpen(false)}
                  disabled={submitting}
                >
                  Batal
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting && <span className="spinner sm" />}
                  Simpan Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toggleTarget)}
        title={toggleTarget?.status === 'active' ? 'Nonaktifkan Admin?' : 'Aktifkan Admin?'}
        message={
          toggleTarget?.status === 'active'
            ? `Akun ${toggleTarget.name} tidak akan bisa masuk ke panel admin sampai diaktifkan kembali.`
            : `Akun ${toggleTarget?.name} akan kembali dapat mengakses panel admin.`
        }
        confirmLabel={toggleTarget?.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}
        variant={toggleTarget?.status === 'active' ? 'danger' : 'primary'}
        loading={toggling}
        onCancel={() => setToggleTarget(null)}
        onConfirm={handleToggleStatus}
      />
    </div>
  );
};
