import React from 'react';
import {
  CreditCard,
  Home,
  MessageSquare,
  Tag,
  UserCheck,
  Users,
} from 'lucide-react';
import { AppConfig } from '../services/config';
import { SidebarShell, type NavItem } from './SidebarShell';

const adminNav: NavItem[] = [
  { path: '/admin/ringkasan', label: 'Ringkasan', icon: <Home size={18} /> },
  { path: '/admin/verifikasi-petani', label: 'Verifikasi Petani', icon: <UserCheck size={18} /> },
  { path: '/admin/data-pengguna', label: 'Data Pengguna', icon: <Users size={18} /> },
  { path: '/admin/transaksi', label: 'Monitoring Transaksi', icon: <CreditCard size={18} /> },
  { path: '/admin/lelang', label: 'Monitoring Lelang', icon: <Tag size={18} /> },
  { path: '/admin/pengaduan', label: 'Pengaduan Pengguna', icon: <MessageSquare size={18} /> },
];

export const AdminShell: React.FC = () => (
  <SidebarShell
    panelTitle="Panel Admin"
    panelName="Admin"
    roleChip="Admin"
    navItems={adminNav}
    badgeLive={!AppConfig.useMock}
    badgeLabel={AppConfig.useMock ? 'Mode Mock' : 'API Live · Admin'}
  />
);
