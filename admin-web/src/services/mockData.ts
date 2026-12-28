// src/services/mockData.ts
// Data mock sesuai desain HTML Panel Super Admin & Panel Admin Panenara

import type {
  AdminAccount,
  AppUser,
  Auction,
  AuditLog,
  Complaint,
  CurrentUser,
  FarmerVerification,
  MonthlyVolume,
  OpsDashboardStats,
  SuperDashboardStats,
  SystemSetting,
  TopCommodity,
  Transaction,
} from '../types';

export interface MockAccountRecord {
  password: string;
  user: CurrentUser;
}

export const mockAccounts: Record<string, MockAccountRecord> = {
  'bagas@panenara.id': {
    password: 'admin123',
    user: {
      id: 'sa-001',
      name: 'Bagas Pratama',
      email: 'bagas@panenara.id',
      role: 'super_admin',
    },
  },
  'rina@panenara.id': {
    password: 'admin123',
    user: {
      id: 'ad-001',
      name: 'Rina Wulandari',
      email: 'rina@panenara.id',
      role: 'admin',
    },
  },
};

export const initialSuperDashboard: SuperDashboardStats = {
  totalUsers: 12480,
  activeAdmins: 8,
  monthlyTransactionValue: 'Rp 4,82 M',
  activeAuctions: 146,
  alerts: [
    {
      title: 'Permintaan ubah peran: Rizky A.',
      subtitle: 'Menunggu persetujuan Super Admin',
      pillLabel: 'Baru',
      pillVariant: 'wn',
    },
    {
      title: 'Percobaan masuk gagal berulang',
      subtitle: 'IP 103.28.x.x · 14 menit lalu',
      pillLabel: 'Cek',
      pillVariant: 'bd',
    },
    {
      title: 'Pencadangan data harian selesai',
      subtitle: 'Hari ini 02.00 WIB',
      pillLabel: 'Aman',
      pillVariant: 'ok',
    },
  ],
  recentActivities: [
    {
      title: 'Rina W. memverifikasi 5 petani',
      subtitle: 'Admin · 09.12 WIB',
    },
    {
      title: 'Bagas P. mengubah biaya layanan',
      subtitle: 'Super Admin · 08.40 WIB',
    },
    {
      title: 'Dimas S. menonaktifkan akun pembeli',
      subtitle: 'Admin · Kemarin',
    },
  ],
};

export const initialAdmins: AdminAccount[] = [
  {
    id: 'sa-001',
    name: 'Bagas Pratama',
    email: 'bagas@panenara.id',
    role: 'super_admin',
    access: 'Akses penuh',
    status: 'active',
  },
  {
    id: 'sa-002',
    name: 'Maya Lestari',
    email: 'maya@panenara.id',
    role: 'super_admin',
    access: 'Hanya baca',
    status: 'active',
  },
  {
    id: 'ad-001',
    name: 'Rina Wulandari',
    email: 'rina@panenara.id',
    role: 'admin',
    access: 'Verifikasi & pengaduan',
    status: 'active',
  },
  {
    id: 'ad-002',
    name: 'Dimas Saputra',
    email: 'dimas@panenara.id',
    role: 'admin',
    access: 'Transaksi & lelang',
    status: 'active',
  },
  {
    id: 'ad-003',
    name: 'Fajar Nugroho',
    email: 'fajar@panenara.id',
    role: 'admin',
    access: 'Terbatas',
    status: 'inactive',
  },
];

export const initialUsers: AppUser[] = [
  {
    id: 'u-001',
    name: 'Sari Dewi',
    role: 'petani',
    region: 'Magelang, Jateng',
    joinedAt: '12 Okt 2026',
    status: 'active',
    verificationStatus: 'Terverifikasi',
  },
  {
    id: 'u-002',
    name: 'PT Segar Nusantara',
    role: 'pembeli',
    region: 'Bekasi, Jabar',
    joinedAt: '3 Okt 2026',
    status: 'active',
    verificationStatus: 'Terverifikasi',
  },
  {
    id: 'u-003',
    name: 'Budi Hartono',
    role: 'petani',
    region: 'Garut, Jabar',
    joinedAt: '28 Sep 2026',
    status: 'pending',
    verificationStatus: 'Menunggu',
  },
  {
    id: 'u-004',
    name: 'Anisa Putri',
    role: 'pengamat',
    region: 'Sleman, DIY',
    joinedAt: '21 Sep 2026',
    status: 'active',
    verificationStatus: 'Aktif',
  },
  {
    id: 'u-005',
    name: 'CV Tani Makmur',
    role: 'pembeli',
    region: 'Surabaya, Jatim',
    joinedAt: '15 Sep 2026',
    status: 'suspended',
    verificationStatus: 'Ditangguhkan',
  },
  {
    id: 'u-006',
    name: 'Wayan Sudarma',
    role: 'petani',
    region: 'Tabanan, Bali',
    joinedAt: '9 Sep 2026',
    status: 'active',
    verificationStatus: 'Terverifikasi',
  },
];

export const initialMonthlyVolumes: MonthlyVolume[] = [
  { month: 'Mei', valueMillions: 2100 },
  { month: 'Jun', valueMillions: 2600 },
  { month: 'Jul', valueMillions: 3050 },
  { month: 'Agu', valueMillions: 3400 },
  { month: 'Sep', valueMillions: 4100 },
  { month: 'Okt', valueMillions: 4820 },
];

export const initialTopCommodities: TopCommodity[] = [
  { name: 'Cabai merah keriting', volume: '182 ton', value: 'Rp 1,41 M', growth: '+12%', growthPositive: true },
  { name: 'Bawang merah', volume: '240 ton', value: 'Rp 1,12 M', growth: '+8%', growthPositive: true },
  { name: 'Padi Inpari 32', volume: '610 ton', value: 'Rp 0,98 M', growth: '+3%', growthPositive: true },
  { name: 'Jagung pipil', volume: '420 ton', value: 'Rp 0,71 M', growth: '-2%', growthPositive: false },
  { name: 'Tomat', volume: '96 ton', value: 'Rp 0,34 M', growth: '+5%', growthPositive: true },
];

export const initialSettings: SystemSetting[] = [
  {
    key: '2fa_admin',
    label: 'Verifikasi dua langkah wajib untuk admin',
    description: 'Berlaku untuk seluruh akun Admin dan Super Admin',
    value: true,
  },
  {
    key: 'ai_grading',
    label: 'Penilaian kualitas AI otomatis',
    description: 'Grade komoditas dinilai AI saat petani mengunggah foto panen',
    value: true,
  },
  {
    key: 'email_winner',
    label: 'Notifikasi email pemenang lelang',
    description: 'Kirim ke pembeli saat penawaran tertinggi terpilih',
    value: true,
  },
  {
    key: 'maintenance',
    label: 'Mode pemeliharaan',
    description: 'Tampilkan halaman pemeliharaan ke semua pengguna',
    value: false,
  },
  {
    key: 'auction_fee',
    label: 'Biaya layanan lelang',
    description: '',
    value: '2,5%',
  },
  {
    key: 'auction_duration',
    label: 'Durasi lelang maksimal',
    description: '',
    value: '7 hari',
  },
  {
    key: 'min_bid_increment',
    label: 'Kenaikan penawaran minimum',
    description: '',
    value: 'Rp 500 / kg',
  },
  {
    key: 'payment_deadline',
    label: 'Batas waktu pembayaran pemenang',
    description: '',
    value: '24 jam',
  },
];

export const initialAuditLogs: AuditLog[] = [
  {
    id: 'log-001',
    actor: 'Rina Wulandari',
    action: 'Menyetujui verifikasi petani',
    module: 'Verifikasi',
    ip: '103.28.14.7',
    timestamp: '8 Nov · 09.12',
  },
  {
    id: 'log-002',
    actor: 'Bagas Pratama',
    action: 'Mengubah biaya layanan jadi 2,5%',
    module: 'Pengaturan',
    ip: '103.28.14.2',
    timestamp: '8 Nov · 08.40',
  },
  {
    id: 'log-003',
    actor: 'Dimas Saputra',
    action: 'Menonaktifkan akun pembeli',
    module: 'Pengguna',
    ip: '103.28.14.9',
    timestamp: '7 Nov · 16.05',
  },
  {
    id: 'log-004',
    actor: 'Maya Lestari',
    action: 'Mengunduh laporan Oktober',
    module: 'Laporan',
    ip: '114.5.20.31',
    timestamp: '7 Nov · 10.22',
  },
  {
    id: 'log-005',
    actor: 'Sistem',
    action: 'Pencadangan data harian',
    module: 'Sistem',
    ip: '-',
    timestamp: '8 Nov · 02.00',
  },
  {
    id: 'log-006',
    actor: 'Fajar Nugroho',
    action: 'Gagal masuk (3x)',
    module: 'Autentikasi',
    ip: '36.72.8.140',
    timestamp: '6 Nov · 21.47',
  },
];

export const initialOpsDashboard: OpsDashboardStats = {
  pendingVerifications: 23,
  todayTransactions: 184,
  activeAuctions: 146,
  openComplaints: 9,
  verificationQueue: [
    {
      name: 'Budi Hartono',
      subtitle: 'Dokumen lahan · Garut, Jabar',
      pillLabel: 'Menunggu',
      pillVariant: 'wn',
    },
    {
      name: 'Kelompok Tani Subur',
      subtitle: 'Foto KTP · Cianjur, Jabar',
      pillLabel: 'Menunggu',
      pillVariant: 'wn',
    },
    {
      name: 'Wayan Sudarma',
      subtitle: 'Selfie dengan KTP · Tabanan, Bali',
      pillLabel: 'Perbaiki',
      pillVariant: 'bd',
    },
  ],
  recentComplaints: [
    {
      title: 'Barang tidak sesuai grade',
      subtitle: 'Pembeli · 20 menit lalu',
      pillLabel: 'Tinggi',
      pillVariant: 'bd',
    },
    {
      title: 'Pembayaran belum masuk',
      subtitle: 'Petani · 1 jam lalu',
      pillLabel: 'Sedang',
      pillVariant: 'wn',
    },
    {
      title: 'Sulit mengunggah foto panen',
      subtitle: 'Petani · 3 jam lalu',
      pillLabel: 'Rendah',
      pillVariant: 'mt',
    },
  ],
};

export const initialVerifications: FarmerVerification[] = [
  {
    id: 'ver-001',
    farmerName: 'Budi Hartono',
    farmerGroup: 'Tani Jaya',
    location: 'Garut, Jabar',
    submittedAt: 'Hari ini · 07.30',
    status: 'waiting',
  },
  {
    id: 'ver-002',
    farmerName: 'Siti Rahayu',
    farmerGroup: 'Sari Bumi',
    location: 'Cianjur, Jabar',
    submittedAt: 'Hari ini · 06.10',
    status: 'waiting',
  },
  {
    id: 'ver-003',
    farmerName: 'Wayan Sudarma',
    farmerGroup: 'Subak Makmur',
    location: 'Tabanan, Bali',
    submittedAt: 'Kemarin',
    status: 'needs_revision',
    reviewNote: 'Foto KTP kurang jelas',
  },
  {
    id: 'ver-004',
    farmerName: 'Sari Dewi',
    farmerGroup: 'Mekar Sentosa',
    location: 'Magelang, Jateng',
    submittedAt: '12 Okt 2026',
    status: 'verified',
  },
  {
    id: 'ver-005',
    farmerName: 'Eko Prasetyo',
    farmerGroup: 'Tani Mandiri',
    location: 'Malang, Jatim',
    submittedAt: '10 Okt 2026',
    status: 'verified',
  },
];

export const initialTransactions: Transaction[] = [
  {
    id: 'TRX-20811',
    buyer: 'PT Segar Nusantara',
    farmer: 'Sari Dewi',
    commodity: 'Cabai merah 1.500 kg',
    value: 'Rp 39.750.000',
    status: 'success',
    createdAt: 'Hari ini · 09.00',
  },
  {
    id: 'TRX-20810',
    buyer: 'CV Tani Makmur',
    farmer: 'Eko Prasetyo',
    commodity: 'Bawang merah 800 kg',
    value: 'Rp 28.000.000',
    status: 'awaiting_payment',
    createdAt: 'Hari ini · 08.30',
  },
  {
    id: 'TRX-20809',
    buyer: 'Warung Sehat',
    farmer: 'Wayan Sudarma',
    commodity: 'Tomat 300 kg',
    value: 'Rp 3.900.000',
    status: 'success',
    createdAt: 'Hari ini · 07.00',
  },
  {
    id: 'TRX-20808',
    buyer: 'PT Segar Nusantara',
    farmer: 'Budi Hartono',
    commodity: 'Jagung 2 ton',
    value: 'Rp 14.400.000',
    status: 'dispute',
    createdAt: 'Kemarin · 16.00',
  },
  {
    id: 'TRX-20807',
    buyer: 'Pangan Jaya',
    farmer: 'Siti Rahayu',
    commodity: 'Padi 1 ton',
    value: 'Rp 6.200.000',
    status: 'success',
    createdAt: 'Kemarin · 14.00',
  },
];

export const initialAuctions: Auction[] = [
  {
    id: 'lel-001',
    title: 'Cabai Merah Keriting Unggul',
    farmer: 'Sari Dewi',
    highestBid: 'Rp 26.500 /kg',
    bidCount: 12,
    endsAt: 'Hari ini · 18.00',
    status: 'active_bidding',
  },
  {
    id: 'lel-002',
    title: 'Bawang Merah Brebes',
    farmer: 'Eko Prasetyo',
    highestBid: 'Rp 35.000 /kg',
    bidCount: 7,
    endsAt: 'Besok · 12.00',
    status: 'active_bidding',
  },
  {
    id: 'lel-003',
    title: 'Tomat Ranti Segar',
    farmer: 'Wayan Sudarma',
    highestBid: 'Rp 13.000 /kg',
    bidCount: 4,
    endsAt: '9 Nov · 09.00',
    status: 'active_bidding',
  },
  {
    id: 'lel-004',
    title: 'Jagung Pipil Kering',
    farmer: 'Budi Hartono',
    highestBid: 'Rp 7.200 /kg',
    bidCount: 9,
    endsAt: 'Selesai',
    status: 'awaiting_payment',
  },
  {
    id: 'lel-005',
    title: 'Padi Inpari 32',
    farmer: 'Siti Rahayu',
    highestBid: 'Rp 6.200 /kg',
    bidCount: 0,
    endsAt: 'Dibatalkan',
    status: 'cancelled',
  },
];

export const initialComplaints: Complaint[] = [
  {
    id: 'ADU-0412',
    reporterRole: 'Pembeli',
    category: 'Kualitas barang',
    summary: 'Grade tidak sesuai hasil AI',
    priority: 'high',
    status: 'open',
    replies: [],
  },
  {
    id: 'ADU-0411',
    reporterRole: 'Petani',
    category: 'Pembayaran',
    summary: 'Dana belum masuk 2 hari',
    priority: 'medium',
    status: 'in_progress',
    replies: [],
  },
  {
    id: 'ADU-0410',
    reporterRole: 'Petani',
    category: 'Aplikasi',
    summary: 'Gagal mengunggah foto panen',
    priority: 'low',
    status: 'in_progress',
    replies: [],
  },
  {
    id: 'ADU-0409',
    reporterRole: 'Pengamat',
    category: 'Investasi',
    summary: 'Pertanyaan bagi hasil proyek',
    priority: 'low',
    status: 'resolved',
    replies: [],
  },
];
