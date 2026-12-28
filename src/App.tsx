import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LoadingState } from './components/AsyncState';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import { AdminShell } from './layouts/AdminShell';
import { SuperAdminShell } from './layouts/SuperAdminShell';
import { ForbiddenPage } from './pages/auth/ForbiddenPage';
import { LoginPage } from './pages/auth/LoginPage';
import { AdAuctionsPage } from './pages/admin/AdAuctionsPage';
import { AdComplaintsPage } from './pages/admin/AdComplaintsPage';
import { AdDashboardPage } from './pages/admin/AdDashboardPage';
import { AdTransactionsPage } from './pages/admin/AdTransactionsPage';
import { AdUsersPage } from './pages/admin/AdUsersPage';
import { AdVerificationPage } from './pages/admin/AdVerificationPage';
import { SaDashboardPage } from './pages/super-admin/SaDashboardPage';
import { SaLogsPage } from './pages/super-admin/SaLogsPage';
import { SaManageAdminsPage } from './pages/super-admin/SaManageAdminsPage';
import { SaReportsPage } from './pages/super-admin/SaReportsPage';
import { SaSettingsPage } from './pages/super-admin/SaSettingsPage';
import { SaUsersPage } from './pages/super-admin/SaUsersPage';
import { isAdminPanelRole } from './types';

const RequireAuth: React.FC<{
  allowSuperOnly?: boolean;
  children: React.ReactElement;
}> = ({ allowSuperOnly = false, children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-page">
        <LoadingState label="Memeriksa sesi..." />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (!isAdminPanelRole(user.role)) return <Navigate to="/forbidden" replace />;
  if (allowSuperOnly && user.role !== 'super_admin') {
    return <Navigate to="/forbidden" replace />;
  }

  return children;
};

const RootRedirect: React.FC = () => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="auth-page">
        <LoadingState label="Memuat aplikasi..." />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'super_admin') return <Navigate to="/super-admin/ringkasan" replace />;
  if (user.role === 'admin') return <Navigate to="/admin/ringkasan" replace />;
  return <Navigate to="/forbidden" replace />;
};

export const App: React.FC = () => (
  <ThemeProvider>
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forbidden" element={<ForbiddenPage />} />

            {/* Panel Super Admin (khusus role super_admin) */}
            <Route
              path="/super-admin"
              element={
                <RequireAuth allowSuperOnly>
                  <SuperAdminShell />
                </RequireAuth>
              }
            >
              <Route index element={<Navigate to="ringkasan" replace />} />
              <Route path="ringkasan" element={<SaDashboardPage />} />
              <Route path="manajemen-admin" element={<SaManageAdminsPage />} />
              <Route path="manajemen-pengguna" element={<SaUsersPage />} />
              <Route path="laporan" element={<SaReportsPage />} />
              <Route path="pengaturan" element={<SaSettingsPage />} />
              <Route path="log-aktivitas" element={<SaLogsPage />} />
            </Route>

            {/* Panel Admin Operasional */}
            <Route
              path="/admin"
              element={
                <RequireAuth>
                  <AdminShell />
                </RequireAuth>
              }
            >
              <Route index element={<Navigate to="ringkasan" replace />} />
              <Route path="ringkasan" element={<AdDashboardPage />} />
              <Route path="verifikasi-petani" element={<AdVerificationPage />} />
              <Route path="data-pengguna" element={<AdUsersPage />} />
              <Route path="transaksi" element={<AdTransactionsPage />} />
              <Route path="lelang" element={<AdAuctionsPage />} />
              <Route path="pengaduan" element={<AdComplaintsPage />} />
            </Route>

            <Route path="*" element={<RootRedirect />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  </ThemeProvider>
);

export default App;
