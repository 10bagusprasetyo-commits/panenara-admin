import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Moon, Sun } from 'lucide-react';
import { PanenaraLogo } from '../../components/PanenaraLogo';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { AppConfig } from '../../services/config';
import { isAdminPanelRole } from '../../types';

export const LoginPage: React.FC = () => {
  const { user, login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [email, setEmail] = useState(AppConfig.useMock ? 'bagas@panenara.id' : '');
  const [password, setPassword] = useState(AppConfig.useMock ? 'admin123' : '');
  const [obscure, setObscure] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) {
    if (!isAdminPanelRole(user.role)) return <Navigate to="/forbidden" replace />;
    return (
      <Navigate
        to={user.role === 'super_admin' ? '/super-admin/ringkasan' : '/admin/ringkasan'}
        replace
      />
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const loggedIn = await login(email, password);
      if (!isAdminPanelRole(loggedIn.role)) {
        navigate('/forbidden', { replace: true });
      } else if (loggedIn.role === 'super_admin') {
        navigate('/super-admin/ringkasan', { replace: true });
      } else {
        navigate('/admin/ringkasan', { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal masuk. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <button
        type="button"
        className="icon-btn bordered"
        onClick={toggleTheme}
        style={{ position: 'fixed', top: 20, right: 20 }}
        aria-label="Ganti tema"
        title={theme === 'dark' ? 'Mode terang' : 'Mode gelap'}
      >
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <div className="auth-box">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            marginBottom: 28,
          }}
        >
          <PanenaraLogo width={32} height={48} onDark={theme === 'dark'} />
          <div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 900,
                letterSpacing: 2,
                color: theme === 'dark' ? '#ffffff' : 'var(--g8)',
              }}
            >
              PANENARA
            </div>
            <div style={{ fontSize: 12, color: 'var(--mut)' }}>
              Panel Kontrol Terpadu
            </div>
          </div>
        </div>

        <div className="auth-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>
              Masuk ke Panel Admin
            </h1>
            <span className={`mock-badge${AppConfig.useMock ? '' : ' live'}`}>
              {AppConfig.useMock ? 'Mock' : 'Live'}
            </span>
          </div>
          <p style={{ margin: '6px 0 22px', color: 'var(--mut)' }}>
            {AppConfig.useMock
              ? 'Khusus Super Admin dan Admin Panenara.'
              : 'Masuk dengan akun admin dari database backend Panenara.'}
          </p>

          {error && <div className="banner error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="login-email">Email</label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--mut)',
                  }}
                />
                <input
                  id="login-email"
                  type="email"
                  className="input"
                  style={{ paddingLeft: 36 }}
                  placeholder="nama@panenara.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="login-password">Kata sandi</label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--mut)',
                  }}
                />
                <input
                  id="login-password"
                  type={obscure ? 'password' : 'text'}
                  className="input"
                  style={{ paddingLeft: 36, paddingRight: 40 }}
                  placeholder="Masukkan kata sandi"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setObscure((v) => !v)}
                  style={{
                    position: 'absolute',
                    right: 8,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--mut)',
                    display: 'inline-flex',
                  }}
                  aria-label={obscure ? 'Tampilkan kata sandi' : 'Sembunyikan kata sandi'}
                >
                  {obscure ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '11px 16px', marginTop: 6 }}
              disabled={loading}
            >
              {loading && <span className="spinner sm" />}
              Masuk
            </button>
          </form>

          {AppConfig.useMock && (
            <>
              <hr className="demo-divider" />
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--mut)', marginBottom: 8 }}>
                Pilih Akun Demo (Mode Mock):
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => {
                    setEmail('bagas@panenara.id');
                    setPassword('admin123');
                    setError(null);
                  }}
                >
                  Super Admin
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => {
                    setEmail('rina@panenara.id');
                    setPassword('admin123');
                    setError(null);
                  }}
                >
                  Admin Ops
                </button>
              </div>
            </>
          )}
        </div>

        <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--mut)', marginTop: 18 }}>
          Akses tidak sah akan dicatat dan dilaporkan.
        </p>
      </div>
    </div>
  );
};
