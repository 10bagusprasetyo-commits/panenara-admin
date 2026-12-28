// src/services/repositories.ts
// Koneksi ke Backend-Panenara (NestJS + PostgreSQL) HANYA untuk Panel Admin:
//   - Auth:              POST /api/auth/login, GET /api/auth/profile
//   - Verifikasi Petani: GET /api/petani-verifikasi, GET /api/petani-verifikasi/menunggu,
//                        GET /api/petani-verifikasi/:id,
//                        PATCH /api/petani-verifikasi/:id/setujui,
//                        PATCH /api/petani-verifikasi/:id/tolak
//   - Data Pengguna:     GET /api/api/users (double prefix bawaan @Controller('api/users') + setGlobalPrefix('api'))
//
// Super Admin dan modul yang belum memiliki endpoint di backend (Transaksi, Lelang, Pengaduan)
// tetap memakai data simulasi (mock) agar tidak error 404.

import type {
  AdminAccount,
  AppRole,
  AppUser,
  Auction,
  AuctionStatus,
  AuditLog,
  Complaint,
  ComplaintPriority,
  ComplaintReply,
  ComplaintStatus,
  CurrentUser,
  FarmerVerification,
  MonthlyVolume,
  OpsDashboardStats,
  PaginatedResult,
  SuperDashboardStats,
  SystemSetting,
  TopCommodity,
  Transaction,
  TransactionStatus,
  UserStatus,
  VerificationStatus,
} from '../types';
import { apiClient, ApiError, tokenStorage } from './apiClient';
import { AppConfig } from './config';
import {
  initialAdmins,
  initialAuctions,
  initialAuditLogs,
  initialComplaints,
  initialMonthlyVolumes,
  initialOpsDashboard,
  initialSettings,
  initialSuperDashboard,
  initialTopCommodities,
  initialTransactions,
  initialUsers,
  initialVerifications,
  mockAccounts,
} from './mockData';

const delay = (ms = 200) => new Promise((r) => setTimeout(r, ms));

// State mock di memori (dipakai untuk Super Admin dan modul tanpa endpoint backend)
let mockAdmins = [...initialAdmins];
let mockUsers = [...initialUsers];
let mockSettings = [...initialSettings];
let mockAuditLogs = [...initialAuditLogs];
let mockVerifications = [...initialVerifications];
const mockTransactions = [...initialTransactions];
const mockAuctions = [...initialAuctions];
let mockComplaints = initialComplaints.map((c) => ({ ...c, replies: [...c.replies] }));

function paginate<T>(items: T[], page = 1, pageSize = 20): PaginatedResult<T> {
  const start = (page - 1) * pageSize;
  return {
    data: items.slice(start, start + pageSize),
    page,
    pageSize,
    total: items.length,
  };
}

function addMockLog(actor: string, action: string, module: string) {
  mockAuditLogs = [
    {
      id: `log-${Date.now()}`,
      actor,
      action,
      module,
      ip: '127.0.0.1',
      timestamp: 'Baru saja',
    },
    ...mockAuditLogs,
  ];
}

function normalizeRole(raw: unknown): AppRole {
  const s = String(raw ?? '').toLowerCase();
  if (s === 'super_admin' || s === 'admin' || s === 'petani' || s === 'pembeli' || s === 'pengamat') {
    return s;
  }
  return 'pengamat';
}

function formatDateId(iso: unknown): string {
  if (!iso) return '-';
  const d = new Date(String(iso));
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function mapBackendVerificationStatus(raw: unknown): VerificationStatus {
  switch (String(raw ?? '').toLowerCase()) {
    case 'terverifikasi':
    case 'verified':
      return 'verified';
    case 'ditolak':
    case 'rejected':
      return 'rejected';
    case 'perlu_perbaikan':
    case 'needs_revision':
      return 'needs_revision';
    case 'menunggu':
    case 'waiting':
    default:
      return 'waiting';
  }
}

interface BackendUserRow {
  id: string;
  nama: string;
  email: string;
  no_hp: string | null;
  role: string | null;
  status: string;
  credit_score?: number;
  rating_avg?: string | null;
  rating_count?: number;
  created_at?: string;
}

interface BackendVerificationRow {
  id: string;
  user_id: string;
  alamat: string;
  ktp_file_path: string;
  selfie_file_path: string;
  lahan_file_path: string;
  npwp_file_path: string | null;
  status: string;
  verifikasi_by: string | null;
  verifikasi_at: string | null;
  catatan: string | null;
  created_at: string;
}

async function fetchBackendUsersRaw(): Promise<BackendUserRow[]> {
  // Backend NestJS: app.setGlobalPrefix('api') + @Controller('api/users') => /api/api/users
  const res = await apiClient.get('/api/users');
  const payload = res.data;
  if (Array.isArray(payload)) return payload as BackendUserRow[];
  if (Array.isArray(payload?.data)) return payload.data as BackendUserRow[];
  return [];
}

function mapBackendUser(u: BackendUserRow): AppUser {
  const statusRaw = String(u.status ?? 'active').toLowerCase();
  const status: UserStatus =
    statusRaw === 'active' || statusRaw === 'aktif'
      ? 'active'
      : statusRaw === 'pending' || statusRaw === 'menunggu'
      ? 'pending'
      : statusRaw === 'suspended' || statusRaw === 'ditangguhkan'
      ? 'suspended'
      : 'inactive';

  return {
    id: String(u.id),
    name: u.nama || u.email,
    email: u.email,
    phone: u.no_hp ?? '-',
    role: normalizeRole(u.role),
    region: '-',
    joinedAt: formatDateId(u.created_at),
    status,
    creditScore: u.credit_score,
    ratingAvg: u.rating_avg ?? null,
    ratingCount: u.rating_count ?? 0,
  };
}

function mapBackendVerification(
  v: BackendVerificationRow,
  userMap: Map<string, BackendUserRow>,
): FarmerVerification {
  const owner = userMap.get(String(v.user_id));
  return {
    id: String(v.id),
    userId: String(v.user_id),
    farmerName: owner?.nama ?? `Petani #${v.user_id}`,
    email: owner?.email,
    phone: owner?.no_hp ?? undefined,
    farmerGroup: '-',
    location: v.alamat || '-',
    submittedAt: formatDateId(v.created_at),
    status: mapBackendVerificationStatus(v.status),
    reviewNote: v.catatan ?? undefined,
    ktpFilePath: v.ktp_file_path,
    selfieFilePath: v.selfie_file_path,
    lahanFilePath: v.lahan_file_path,
    npwpFilePath: v.npwp_file_path,
    verifiedBy: v.verifikasi_by,
    verifiedAt: v.verifikasi_at ? formatDateId(v.verifikasi_at) : null,
  };
}

// ─── Auth Repository (TERHUBUNG KE BACKEND) ──────────────────────────────────

export const authRepo = {
  async login(email: string, password: string): Promise<CurrentUser> {
    if (AppConfig.useMock) {
      await delay(300);
      const acct = mockAccounts[email.trim().toLowerCase()];
      if (!acct || acct.password !== password) {
        throw new ApiError('Email atau kata sandi tidak valid.', 'INVALID_CREDENTIALS', 401);
      }
      tokenStorage.save(`mock.${acct.user.id}`, acct.user);
      return acct.user;
    }

    const res = await apiClient.post('/auth/login', {
      email: email.trim(),
      password,
    });
    const body = res.data;
    const token = body?.access_token ?? body?.data?.access_token;
    const rawUser = body?.user ?? body?.data?.user;

    if (!token || !rawUser) {
      throw new ApiError('Respons login dari server tidak lengkap.', 'INVALID_RESPONSE');
    }

    const currentUser: CurrentUser = {
      id: String(rawUser.id),
      name: String(rawUser.nama ?? rawUser.name ?? rawUser.email),
      email: String(rawUser.email),
      role: normalizeRole(rawUser.role),
    };

    tokenStorage.save(token, currentUser);
    return currentUser;
  },

  async getMe(): Promise<CurrentUser | null> {
    const token = tokenStorage.getAccess();
    if (!token) return null;

    if (AppConfig.useMock) {
      await delay(80);
      if (!token.startsWith('mock.')) return null;
      const id = token.slice(5);
      const found = Object.values(mockAccounts).find((a) => a.user.id === id);
      return found?.user ?? null;
    }

    try {
      // Backend GET /api/auth/profile memverifikasi JWT dan mengembalikan { sub, email, role }
      const res = await apiClient.get('/auth/profile');
      const jwtUser = res.data?.user ?? res.data;
      const cached = tokenStorage.getUser();
      const user: CurrentUser = {
        id: String(jwtUser?.sub ?? cached?.id ?? ''),
        name: cached?.name ?? String(jwtUser?.email ?? 'Admin'),
        email: String(jwtUser?.email ?? cached?.email ?? ''),
        role: normalizeRole(jwtUser?.role ?? cached?.role),
      };
      tokenStorage.save(token, user);
      return user;
    } catch {
      tokenStorage.clear();
      return null;
    }
  },

  async logout(): Promise<void> {
    tokenStorage.clear();
  },
};

// ─── Super Admin Repositories (TETAP MOCK — hanya Admin yg disambung) ────────

export const superAdminRepo = {
  async getDashboard(): Promise<SuperDashboardStats> {
    await delay();
    return {
      ...initialSuperDashboard,
      activeAdmins: mockAdmins.filter((a) => a.status === 'active').length,
    };
  },
};

export const adminMgmtRepo = {
  async getAdmins(params?: {
    page?: number;
    pageSize?: number;
    q?: string;
  }): Promise<PaginatedResult<AdminAccount>> {
    await delay();
    const page = params?.page ?? 1;
    const pageSize = params?.pageSize ?? 20;
    const q = params?.q?.trim().toLowerCase() ?? '';
    const filtered = q
      ? mockAdmins.filter(
          (a) => a.name.toLowerCase().includes(q) || a.email.toLowerCase().includes(q),
        )
      : mockAdmins;
    return paginate(filtered, page, pageSize);
  },

  async createAdmin(payload: {
    name: string;
    email: string;
    role: 'super_admin' | 'admin';
    access: string;
    password: string;
  }): Promise<AdminAccount> {
    await delay();
    const created: AdminAccount = {
      id: `ad-${Date.now()}`,
      name: payload.name,
      email: payload.email,
      role: payload.role,
      access: payload.access,
      status: 'active',
    };
    mockAdmins = [created, ...mockAdmins];
    addMockLog('Super Admin', `Menambahkan admin ${created.name}`, 'Admin');
    return created;
  },

  async setAdminStatus(id: string, status: UserStatus): Promise<AdminAccount> {
    await delay();
    const idx = mockAdmins.findIndex((a) => a.id === id);
    if (idx < 0) throw new ApiError('Admin tidak ditemukan.', 'NOT_FOUND', 404);
    const updated = { ...mockAdmins[idx], status };
    mockAdmins[idx] = updated;
    addMockLog('Super Admin', `Mengubah status ${updated.name} menjadi ${status}`, 'Admin');
    return updated;
  },
};

export const userRepo = {
  // Dipakai oleh Super Admin (tetap mock)
  async getUsers(params?: {
    page?: number;
    pageSize?: number;
    q?: string;
    role?: AppRole | '';
    status?: UserStatus | '';
  }): Promise<PaginatedResult<AppUser>> {
    await delay();
    const page = params?.page ?? 1;
    const pageSize = params?.pageSize ?? 20;
    const q = params?.q?.trim().toLowerCase() ?? '';
    const filtered = mockUsers.filter((u) => {
      if (params?.role && u.role !== params.role) return false;
      if (params?.status && u.status !== params.status) return false;
      if (q) {
        return (
          u.name.toLowerCase().includes(q) ||
          u.region.toLowerCase().includes(q)
        );
      }
      return true;
    });
    return paginate(filtered, page, pageSize);
  },

  // Dipakai oleh Admin Operasional -> TERHUBUNG KE GET /api/api/users
  async getAdminUsers(params?: {
    page?: number;
    pageSize?: number;
    q?: string;
    role?: AppRole | '';
  }): Promise<PaginatedResult<AppUser>> {
    const page = params?.page ?? 1;
    const pageSize = params?.pageSize ?? 20;
    const q = params?.q?.trim().toLowerCase() ?? '';

    if (AppConfig.useMock) {
      return userRepo.getUsers({ page, pageSize, q, role: params?.role });
    }

    const raw = await fetchBackendUsersRaw();
    const mapped = raw.map(mapBackendUser);
    const filtered = mapped.filter((u) => {
      if (params?.role && u.role !== params.role) return false;
      if (q) {
        return (
          u.name.toLowerCase().includes(q) ||
          (u.email?.toLowerCase().includes(q) ?? false) ||
          (u.phone?.toLowerCase().includes(q) ?? false)
        );
      }
      return true;
    });
    return paginate(filtered, page, pageSize);
  },

  async setUserStatus(id: string, status: UserStatus): Promise<AppUser> {
    await delay();
    const idx = mockUsers.findIndex((u) => u.id === id);
    if (idx < 0) throw new ApiError('Pengguna tidak ditemukan.', 'NOT_FOUND', 404);
    const updated = {
      ...mockUsers[idx],
      status,
      verificationStatus:
        status === 'suspended' ? 'Ditangguhkan' : status === 'active' ? 'Aktif' : mockUsers[idx].verificationStatus,
    };
    mockUsers[idx] = updated;
    addMockLog('Super Admin', `Mengubah status pengguna ${updated.name}`, 'Pengguna');
    return updated;
  },
};

export const reportRepo = {
  async getMonthlyVolume(): Promise<MonthlyVolume[]> {
    await delay();
    return initialMonthlyVolumes;
  },

  async getTopCommodities(): Promise<TopCommodity[]> {
    await delay();
    return initialTopCommodities;
  },
};

export const settingsRepo = {
  async getSettings(): Promise<SystemSetting[]> {
    await delay();
    return mockSettings.map((s) => ({ ...s }));
  },

  async updateSettings(values: Record<string, boolean | string>): Promise<void> {
    await delay();
    mockSettings = mockSettings.map((s) =>
      Object.prototype.hasOwnProperty.call(values, s.key)
        ? { ...s, value: values[s.key] }
        : s,
    );
    addMockLog('Super Admin', `Memperbarui pengaturan (${Object.keys(values).join(', ')})`, 'Pengaturan');
  },
};

export const auditLogRepo = {
  async getLogs(params?: {
    page?: number;
    pageSize?: number;
    module?: string;
    q?: string;
  }): Promise<PaginatedResult<AuditLog>> {
    await delay();
    const page = params?.page ?? 1;
    const pageSize = params?.pageSize ?? 20;
    const q = params?.q?.trim().toLowerCase() ?? '';
    const filtered = mockAuditLogs.filter((l) => {
      if (params?.module && l.module.toLowerCase() !== params.module.toLowerCase()) {
        return false;
      }
      if (q) {
        return l.actor.toLowerCase().includes(q) || l.action.toLowerCase().includes(q);
      }
      return true;
    });
    return paginate(filtered, page, pageSize);
  },
};

// ─── Admin Operasional Repositories ──────────────────────────────────────────

// Ringkasan Operasional: TERHUBUNG KE GET /api/petani-verifikasi/menunggu & GET /api/api/users
export const opsRepo = {
  async getDashboard(): Promise<OpsDashboardStats> {
    if (AppConfig.useMock) {
      await delay();
      return {
        ...initialOpsDashboard,
        isLiveBackend: false,
        pendingVerifications:
          mockVerifications.filter((v) => v.status === 'waiting').length,
        openComplaints:
          mockComplaints.filter((c) => c.status === 'open' || c.status === 'in_progress').length,
      };
    }

    const [pendingRes, usersRaw] = await Promise.all([
      apiClient.get('/petani-verifikasi/menunggu'),
      fetchBackendUsersRaw().catch(() => [] as BackendUserRow[]),
    ]);

    const pendingRows = (Array.isArray(pendingRes.data)
      ? pendingRes.data
      : []) as BackendVerificationRow[];
    const userMap = new Map(usersRaw.map((u) => [String(u.id), u]));

    const verificationQueue = pendingRows.slice(0, 6).map((row) => {
      const owner = userMap.get(String(row.user_id));
      return {
        name: owner?.nama ?? `Petani #${row.user_id}`,
        subtitle: row.alamat || formatDateId(row.created_at),
        pillLabel: 'Menunggu',
        pillVariant: 'wn' as const,
      };
    });

    return {
      pendingVerifications: pendingRows.length,
      todayTransactions: 0,
      activeAuctions: 0,
      openComplaints: 0,
      totalUsers: usersRaw.length,
      isLiveBackend: true,
      verificationQueue,
      recentComplaints: [],
    };
  },
};

// Verifikasi Petani: TERHUBUNG KE BACKEND
//   GET   /api/petani-verifikasi
//   GET   /api/petani-verifikasi/:id
//   PATCH /api/petani-verifikasi/:id/setujui  (body: { catatan? })
//   PATCH /api/petani-verifikasi/:id/tolak    (body: { catatan? })
export const verificationRepo = {
  async getVerifications(params?: {
    page?: number;
    pageSize?: number;
    status?: VerificationStatus | '';
    q?: string;
  }): Promise<PaginatedResult<FarmerVerification>> {
    const page = params?.page ?? 1;
    const pageSize = params?.pageSize ?? 20;
    const q = params?.q?.trim().toLowerCase() ?? '';

    if (AppConfig.useMock) {
      await delay();
      const filtered = mockVerifications.filter((v) => {
        if (params?.status && v.status !== params.status) return false;
        if (q) {
          return (
            v.farmerName.toLowerCase().includes(q) ||
            v.farmerGroup.toLowerCase().includes(q) ||
            v.location.toLowerCase().includes(q)
          );
        }
        return true;
      });
      return paginate(filtered, page, pageSize);
    }

    const endpoint =
      params?.status === 'waiting' ? '/petani-verifikasi/menunggu' : '/petani-verifikasi';

    const [verRes, usersRaw] = await Promise.all([
      apiClient.get(endpoint),
      fetchBackendUsersRaw().catch(() => [] as BackendUserRow[]),
    ]);

    const rows = (Array.isArray(verRes.data) ? verRes.data : []) as BackendVerificationRow[];
    const userMap = new Map(usersRaw.map((u) => [String(u.id), u]));

    const mapped = rows.map((row) => mapBackendVerification(row, userMap));
    const filtered = mapped.filter((v) => {
      if (params?.status && v.status !== params.status) return false;
      if (q) {
        return (
          v.farmerName.toLowerCase().includes(q) ||
          (v.email?.toLowerCase().includes(q) ?? false) ||
          v.location.toLowerCase().includes(q) ||
          v.id.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return paginate(filtered, page, pageSize);
  },

  async getVerificationDetail(id: string): Promise<FarmerVerification> {
    if (AppConfig.useMock) {
      await delay(100);
      const found = mockVerifications.find((v) => v.id === id);
      if (!found) throw new ApiError('Pengajuan tidak ditemukan.', 'NOT_FOUND', 404);
      return found;
    }

    const [verRes, usersRaw] = await Promise.all([
      apiClient.get(`/petani-verifikasi/${id}`),
      fetchBackendUsersRaw().catch(() => [] as BackendUserRow[]),
    ]);
    const userMap = new Map(usersRaw.map((u) => [String(u.id), u]));
    return mapBackendVerification(verRes.data as BackendVerificationRow, userMap);
  },

  async approve(id: string, catatan?: string): Promise<FarmerVerification> {
    if (AppConfig.useMock) {
      await delay();
      const idx = mockVerifications.findIndex((v) => v.id === id);
      if (idx < 0) throw new ApiError('Verifikasi tidak ditemukan.', 'NOT_FOUND', 404);
      const updated: FarmerVerification = {
        ...mockVerifications[idx],
        status: 'verified',
        reviewNote: catatan || undefined,
      };
      mockVerifications[idx] = updated;
      return updated;
    }

    const res = await apiClient.patch(`/petani-verifikasi/${id}/setujui`, {
      catatan: catatan?.trim() || undefined,
    });
    const row = (res.data?.pengajuan ?? res.data) as BackendVerificationRow;
    const usersRaw = await fetchBackendUsersRaw().catch(() => [] as BackendUserRow[]);
    return mapBackendVerification(row, new Map(usersRaw.map((u) => [String(u.id), u])));
  },

  async requestRevision(id: string, note: string): Promise<FarmerVerification> {
    if (AppConfig.useMock) {
      await delay();
      const idx = mockVerifications.findIndex((v) => v.id === id);
      if (idx < 0) throw new ApiError('Verifikasi tidak ditemukan.', 'NOT_FOUND', 404);
      const updated: FarmerVerification = {
        ...mockVerifications[idx],
        status: 'needs_revision',
        reviewNote: note,
      };
      mockVerifications[idx] = updated;
      return updated;
    }
    throw new ApiError(
      'Backend saat ini belum menyediakan endpoint minta perbaikan. Gunakan Setujui atau Tolak.',
      'NOT_SUPPORTED',
      501,
    );
  },

  async reject(id: string, catatan: string): Promise<FarmerVerification> {
    if (AppConfig.useMock) {
      await delay();
      const idx = mockVerifications.findIndex((v) => v.id === id);
      if (idx < 0) throw new ApiError('Verifikasi tidak ditemukan.', 'NOT_FOUND', 404);
      const updated: FarmerVerification = {
        ...mockVerifications[idx],
        status: 'rejected',
        reviewNote: catatan,
      };
      mockVerifications[idx] = updated;
      return updated;
    }

    const res = await apiClient.patch(`/petani-verifikasi/${id}/tolak`, {
      catatan: catatan.trim(),
    });
    const row = (res.data?.pengajuan ?? res.data) as BackendVerificationRow;
    const usersRaw = await fetchBackendUsersRaw().catch(() => [] as BackendUserRow[]);
    return mapBackendVerification(row, new Map(usersRaw.map((u) => [String(u.id), u])));
  },
};

// Transaksi, Lelang, Pengaduan: belum ada endpoint di Backend-Panenara-main -> mock sementara
export const transactionRepo = {
  async getTransactions(params?: {
    page?: number;
    pageSize?: number;
    status?: TransactionStatus | '';
    q?: string;
  }): Promise<PaginatedResult<Transaction>> {
    await delay();
    const page = params?.page ?? 1;
    const pageSize = params?.pageSize ?? 20;
    const q = params?.q?.trim().toLowerCase() ?? '';
    const filtered = mockTransactions.filter((t) => {
      if (params?.status && t.status !== params.status) return false;
      if (q) {
        return (
          t.id.toLowerCase().includes(q) ||
          t.buyer.toLowerCase().includes(q) ||
          t.farmer.toLowerCase().includes(q) ||
          t.commodity.toLowerCase().includes(q)
        );
      }
      return true;
    });
    return paginate(filtered, page, pageSize);
  },
};

export const auctionRepo = {
  async getAuctions(params?: {
    page?: number;
    pageSize?: number;
    status?: AuctionStatus | '';
    q?: string;
  }): Promise<PaginatedResult<Auction>> {
    await delay();
    const page = params?.page ?? 1;
    const pageSize = params?.pageSize ?? 20;
    const q = params?.q?.trim().toLowerCase() ?? '';
    const filtered = mockAuctions.filter((a) => {
      if (params?.status && a.status !== params.status) return false;
      if (q) {
        return (
          a.id.toLowerCase().includes(q) ||
          a.title.toLowerCase().includes(q) ||
          a.farmer.toLowerCase().includes(q)
        );
      }
      return true;
    });
    return paginate(filtered, page, pageSize);
  },
};

export const complaintRepo = {
  async getComplaints(params?: {
    page?: number;
    pageSize?: number;
    status?: ComplaintStatus | '';
    priority?: ComplaintPriority | '';
    q?: string;
  }): Promise<PaginatedResult<Complaint>> {
    await delay();
    const page = params?.page ?? 1;
    const pageSize = params?.pageSize ?? 20;
    const q = params?.q?.trim().toLowerCase() ?? '';
    const filtered = mockComplaints.filter((c) => {
      if (params?.status && c.status !== params.status) return false;
      if (params?.priority && c.priority !== params.priority) return false;
      if (q) {
        return (
          c.id.toLowerCase().includes(q) ||
          c.summary.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
    return paginate(filtered, page, pageSize);
  },

  async updateComplaint(
    id: string,
    patch: { status?: ComplaintStatus; priority?: ComplaintPriority; assignedTo?: string },
  ): Promise<Complaint> {
    await delay();
    const idx = mockComplaints.findIndex((c) => c.id === id);
    if (idx < 0) throw new ApiError('Pengaduan tidak ditemukan.', 'NOT_FOUND', 404);
    const updated: Complaint = {
      ...mockComplaints[idx],
      status: patch.status ?? mockComplaints[idx].status,
      priority: patch.priority ?? mockComplaints[idx].priority,
      assignedTo: patch.assignedTo ?? mockComplaints[idx].assignedTo,
    };
    mockComplaints = mockComplaints.map((c, i) => (i === idx ? updated : c));
    return updated;
  },

  async addReply(complaintId: string, body: string, authorName = 'Admin'): Promise<ComplaintReply> {
    await delay();
    const reply: ComplaintReply = {
      id: `reply-${Date.now()}`,
      author: authorName,
      body,
      createdAt: 'Baru saja',
    };
    mockComplaints = mockComplaints.map((c) =>
      c.id === complaintId ? { ...c, replies: [...c.replies, reply] } : c,
    );
    return reply;
  },
};
