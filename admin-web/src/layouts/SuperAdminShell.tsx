import React from 'react';
import {
  BarChart3,
  FileText,
  Home,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { SidebarShell, type NavItem } from './SidebarShell';

const superAdminNav: NavItem[] = [
  { path: '/super-admin/ringkasan', label: 'Ringkasan', icon: <Home size={18} /> },
  { path: '/super-admin/manajemen-admin', label: 'Manajemen Admin', icon: <ShieldCheck size={18} /> },
  { path: '/super-admin/manajemen-pengguna', label: 'Manajemen Pengguna', icon: <Users size={18} /> },
  { path: '/super-admin/laporan', label: 'Laporan Keseluruhan', icon: <BarChart3 size={18} /> },
  { path: '/super-admin/pengaturan', label: 'Pengaturan Sistem', icon: <Settings size={18} /> },
  { path: '/super-admin/log-aktivitas', label: 'Log Aktivitas', icon: <FileText size={18} /> },
];

export const SuperAdminShell: React.FC = () => (
  <SidebarShell
    panelTitle="Panel Super Admin"
    panelName="Super Admin"
    roleChip="Super Admin"
    navItems={superAdminNav}
    badgeLive={false}
    badgeLabel="Mode Mock"
  />
);
