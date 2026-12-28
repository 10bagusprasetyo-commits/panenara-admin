# Panenara Admin Web (React + Vite + TypeScript)

Panel web admin Panenara versi React (terpisah dari aplikasi mobile Flutter Android). Saat ini **Panel Admin** sudah disambungkan ke **Backend-Panenara (NestJS + PostgreSQL)** di `localhost:3000`, sedangkan **Panel Super Admin** tetap menggunakan mode simulasi (mock).

## Endpoint Backend yang Terhubung (Khusus Admin)

Lewat Vite dev proxy `/api` → `http://localhost:3000` (tanpa rewrite, sesuai `app.setGlobalPrefix('api')` di backend, sekaligus menghindari CORS):

| Fitur | Method & Path Backend |
|---|---|
| Login Admin | `POST /api/auth/login` |
| Cek Sesi Token | `GET /api/auth/profile` |
| Ringkasan Antrean | `GET /api/petani-verifikasi/menunggu` |
| Daftar Verifikasi Petani | `GET /api/petani-verifikasi` |
| Detail Verifikasi Petani | `GET /api/petani-verifikasi/:id` |
| Setujui Verifikasi Petani | `PATCH /api/petani-verifikasi/:id/setujui` |
| Tolak Verifikasi Petani | `PATCH /api/petani-verifikasi/:id/tolak` |
| Data Pengguna | `GET /api/api/users` |

> Catatan: Modul `Transaksi`, `Lelang`, `Pengaduan`, dan seluruh modul `Super Admin` belum memiliki endpoint di backend sehingga tetap menampilkan data simulasi sementara agar tidak error 404.

## Menjalankan

1. Pastikan backend NestJS berjalan di `http://localhost:3000` (dan PostgreSQL aktif).
2. Jalankan web admin:

```bash
cd admin-web
npm install
npm run dev
```

3. Buka `http://localhost:5173` dan login menggunakan email/password akun `admin` yang ada di database PostgreSQL backend.

### Kembali ke Mode Mock (opsional)

Ubah `.env`:
```env
VITE_USE_MOCK=true
```
Lalu restart `npm run dev`. Akun demo mock:
- **Admin Operasional**: `rina@panenara.id` / `admin123`
- **Super Admin**: `bagas@panenara.id` / `admin123`

## Build Produksi

```bash
npm run build
npm run preview
```
