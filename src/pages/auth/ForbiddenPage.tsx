import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldOff } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export const ForbiddenPage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleBack = () => {
    if (user?.role === 'super_admin') {
      navigate('/super-admin/ringkasan', { replace: true });
    } else if (user?.role === 'admin') {
      navigate('/admin/ringkasan', { replace: true });
    } else {
      navigate('/login', { replace: true });
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 440, textAlign: 'center' }}>
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            background: 'var(--bd-bg)',
            color: 'var(--bd-tx)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 16,
          }}
        >
          <ShieldOff size={30} />
        </div>
        <h1 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 800 }}>
          Akses Ditolak (403)
        </h1>
        <p style={{ margin: '0 0 22px', color: 'var(--mut)' }}>
          Anda tidak memiliki izin untuk membuka halaman ini. Halaman Panel Super
          Admin hanya dapat diakses oleh peran Super Admin.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button type="button" className="btn btn-primary" onClick={handleBack}>
            Kembali ke Panel Saya
          </button>
          <button type="button" className="btn btn-outline" onClick={handleLogout}>
            Keluar
          </button>
        </div>
      </div>
    </div>
  );
};
