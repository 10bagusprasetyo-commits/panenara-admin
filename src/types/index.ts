// src/types/index.ts

export type AppRole = 'super_admin' | 'admin' | 'petani' | 'pembeli' | 'pengamat';

export type PillVariant = 'ok' | 'wn' | 'bd' | 'mt';

export type UserStatus = 'active' | 'inactive' | 'pending' | 'suspended';

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: AppRole;
}

export interface PaginatedResult<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
}

// ─── Super Admin ─────────────────────────────────────────────────────────────

export interface AlertItem {
  title: string;
  subtitle: string;
  pillLabel: string;
  pillVariant: PillVariant;
}

export interface ActivityItem {
  title: string;
  subtitle?: string;
}

export interface SuperDashboardStats {
  totalUsers: number;
  activeAdmins: number;
  monthlyTransactionValue: string;
  activeAuctions: number;
  alerts: AlertItem[];
  recentActivities: ActivityItem[];
}

export interface AdminAccount {
  id: string;
  name: string;
  email: string;
  role: 'super_admin' | 'admin';
  access: string;
  status: UserStatus;
}

export interface AppUser {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  role: AppRole;
  region: string;
  joinedAt: string;
  status: UserStatus;
  verificationStatus?: string;
  creditScore?: number;
  ratingAvg?: string | null;
  ratingCount?: number;
}

export interface MonthlyVolume {
  month: string;
  valueMillions: number;
}

export interface TopCommodity {
  name: string;
  volume: string;
  value: string;
  growth: string;
  growthPositive: boolean;
}

export interface SystemSetting {
  key: string;
  label: string;
  description: string;
  value: boolean | string;
}

export interface AuditLog {
  id: string;
  actor: string;
  action: string;
  module: string;
  ip: string;
  timestamp: string;
}

// ─── Admin Operasional ───────────────────────────────────────────────────────

export interface VerificationQueueItem {
  name: string;
  subtitle: string;
  pillLabel: string;
  pillVariant: PillVariant;
}

export interface ComplaintSummaryItem {
  title: string;
  subtitle: string;
  pillLabel: string;
  pillVariant: PillVariant;
}

export interface OpsDashboardStats {
  pendingVerifications: number;
  todayTransactions: number;
  activeAuctions: number;
  openComplaints: number;
  totalUsers?: number;
  isLiveBackend?: boolean;
  verificationQueue: VerificationQueueItem[];
  recentComplaints: ComplaintSummaryItem[];
}

export type VerificationStatus = 'waiting' | 'needs_revision' | 'verified' | 'rejected';

export interface FarmerVerification {
  id: string;
  userId?: string;
  farmerName: string;
  email?: string;
  phone?: string;
  farmerGroup: string;
  location: string;
  submittedAt: string;
  status: VerificationStatus;
  reviewNote?: string;
  ktpFilePath?: string;
  selfieFilePath?: string;
  lahanFilePath?: string;
  npwpFilePath?: string | null;
  verifiedBy?: string | null;
  verifiedAt?: string | null;
}

export type TransactionStatus = 'success' | 'awaiting_payment' | 'failed' | 'dispute';

export interface Transaction {
  id: string;
  buyer: string;
  farmer: string;
  commodity: string;
  value: string;
  status: TransactionStatus;
  createdAt: string;
}

export type AuctionStatus = 'active_bidding' | 'awaiting_payment' | 'ended' | 'cancelled';

export interface Auction {
  id: string;
  title: string;
  farmer: string;
  highestBid: string;
  bidCount: number;
  endsAt: string;
  status: AuctionStatus;
}

export type ComplaintPriority = 'low' | 'medium' | 'high';
export type ComplaintStatus = 'open' | 'in_progress' | 'resolved' | 'escalated';

export interface ComplaintReply {
  id: string;
  author: string;
  body: string;
  createdAt: string;
}

export interface Complaint {
  id: string;
  reporterRole: string;
  category: string;
  summary: string;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  assignedTo?: string;
  replies: ComplaintReply[];
}

// ─── Helper Label & Badge Mappings ───────────────────────────────────────────

export function roleLabel(role: AppRole): string {
  switch (role) {
    case 'super_admin':
      return 'Super Admin';
    case 'admin':
      return 'Admin';
    case 'petani':
      return 'Petani';
    case 'pembeli':
      return 'Pembeli';
    case 'pengamat':
      return 'Pengamat';
  }
}

export function isAdminPanelRole(role: AppRole): boolean {
  return role === 'super_admin' || role === 'admin';
}

export function userStatusBadge(status: UserStatus): { label: string; variant: PillVariant } {
  switch (status) {
    case 'active':
      return { label: 'Aktif', variant: 'ok' };
    case 'pending':
      return { label: 'Menunggu', variant: 'wn' };
    case 'suspended':
      return { label: 'Ditangguhkan', variant: 'bd' };
    case 'inactive':
      return { label: 'Nonaktif', variant: 'mt' };
  }
}

export function verificationStatusBadge(status: VerificationStatus): {
  label: string;
  variant: PillVariant;
} {
  switch (status) {
    case 'waiting':
      return { label: 'Menunggu', variant: 'wn' };
    case 'needs_revision':
      return { label: 'Perlu perbaikan', variant: 'bd' };
    case 'verified':
      return { label: 'Terverifikasi', variant: 'ok' };
    case 'rejected':
      return { label: 'Ditolak', variant: 'bd' };
  }
}

export function transactionStatusBadge(status: TransactionStatus): {
  label: string;
  variant: PillVariant;
} {
  switch (status) {
    case 'success':
      return { label: 'Berhasil', variant: 'ok' };
    case 'awaiting_payment':
      return { label: 'Menunggu bayar', variant: 'wn' };
    case 'failed':
      return { label: 'Gagal', variant: 'bd' };
    case 'dispute':
      return { label: 'Sengketa', variant: 'bd' };
  }
}

export function auctionStatusBadge(status: AuctionStatus): {
  label: string;
  variant: PillVariant;
} {
  switch (status) {
    case 'active_bidding':
      return { label: 'Sedang ditawar', variant: 'ok' };
    case 'awaiting_payment':
      return { label: 'Menunggu pembayaran', variant: 'wn' };
    case 'ended':
      return { label: 'Selesai', variant: 'mt' };
    case 'cancelled':
      return { label: 'Dibatalkan', variant: 'mt' };
  }
}

export function complaintPriorityBadge(priority: ComplaintPriority): {
  label: string;
  variant: PillVariant;
} {
  switch (priority) {
    case 'high':
      return { label: 'Tinggi', variant: 'bd' };
    case 'medium':
      return { label: 'Sedang', variant: 'wn' };
    case 'low':
      return { label: 'Rendah', variant: 'mt' };
  }
}

export function complaintStatusBadge(status: ComplaintStatus): {
  label: string;
  variant: PillVariant;
} {
  switch (status) {
    case 'open':
      return { label: 'Terbuka', variant: 'wn' };
    case 'in_progress':
      return { label: 'Diproses', variant: 'wn' };
    case 'resolved':
      return { label: 'Selesai', variant: 'ok' };
    case 'escalated':
      return { label: 'Eskalasi', variant: 'bd' };
  }
}
