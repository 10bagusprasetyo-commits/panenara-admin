import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, Moon, Sun, X } from 'lucide-react';
import { AvatarInitials } from '../components/AvatarInitials';
import { PanenBrand, PanenaraLogo } from '../components/PanenaraLogo';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { AppConfig } from '../services/config';
import { roleLabel } from '../types';

export interface NavItem {
  path: string;
  label: string;
  icon: React.ReactNode;
}

interface SidebarShellProps {
  panelTitle: string;
  panelName: string;
  roleChip: string;
  navItems: NavItem[];
  badgeLive?: boolean;
  badgeLabel?: string;
}

export const SidebarShell: React.FC<SidebarShellProps> = ({
  panelTitle,
  panelName,
  roleChip,
  navItems,
  badgeLive,
  badgeLabel,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const currentNav =
    navItems.find((item) => location.pathname.startsWith(item.path)) ?? navItems[0];

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="shell">
      <div
        className={`sidebar-backdrop${drawerOpen ? ' open' : ''}`}
        onClick={() => setDrawerOpen(false)}
      />

      <aside className={`sidebar${drawerOpen ? ' open' : ''}`}>
        <div className="sidebar-scroll">
          <div className="brand-row">
            <PanenaraLogo onDark={theme === 'dark'} />
            <PanenBrand subtitle={panelTitle} onDark={theme === 'dark'} />
            {drawerOpen && (
              <button
                type="button"
                className="icon-btn"
                style={{ marginLeft: 'auto' }}
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup menu"
              >
                <X size={18} />
              </button>
            )}
          </div>

          <div className="role-chip">{roleChip}</div>

          <nav className="nav-list" aria-label={panelTitle}>
            {navItems.map((item) => {
              const active = location.pathname.startsWith(item.path);
              return (
                <button
                  key={item.path}
                  type="button"
                  className={`nav-item${active ? ' active' : ''}`}
                  onClick={() => {
                    navigate(item.path);
                    setDrawerOpen(false);
                  }}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="profile-card">
            <AvatarInitials name={user?.name ?? 'Admin'} />
            <div style={{ minWidth: 0 }}>
              <div className="profile-name">{user?.name ?? 'Pengguna'}</div>
              <div className="profile-role">{user ? roleLabel(user.role) : '-'}</div>
            </div>
          </div>
        </div>
      </aside>

      <div className="shell-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="icon-btn bordered mobile-menu-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu"
            >
              <Menu size={18} />
            </button>
            <div className="breadcrumb">
              Dashboard {panelName} › <strong>{currentNav?.label}</strong>
            </div>
          </div>

          <div className="topbar-actions">
            <span
              className={`mock-badge${(badgeLive ?? !AppConfig.useMock) ? ' live' : ''}`}
              title={
                (badgeLive ?? !AppConfig.useMock)
                  ? `Terhubung ke ${AppConfig.apiBaseUrl}`
                  : 'Menggunakan data simulasi'
              }
            >
              {badgeLabel ?? (AppConfig.useMock ? 'Mode Mock' : 'API Live')}
            </span>
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Mode terang' : 'Mode gelap'}
              aria-label="Ganti tema"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              type="button"
              className="icon-btn"
              title="Notifikasi"
              aria-label="Notifikasi"
            >
              <Bell size={18} />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={handleLogout}
              title="Keluar"
              aria-label="Keluar"
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
