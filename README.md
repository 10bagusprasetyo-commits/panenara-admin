# Panenara Admin Web (React + Vite + TypeScript)

Panel web admin Panenara versi murni **React + Vite + TypeScript**. Saat ini **Panel Admin** sudah disambungkan ke **Backend-Panenara (NestJS + PostgreSQL)** di folder `backend/` (`localhost:3000`), sedangkan **Panel Super Admin** tetap menggunakan mode simulasi (mock).

## Struktur Folder

- `src/` — Aplikasi React (Admin & Super Admin, routing, komponen, API client)
- `backend/` — Backend NestJS (`Backend-Panenara-main`)
- `docs/backend/` — Dokumen kontrak & referensi backend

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

## Cara Menjalankan

1. **Terminal 1 — Backend NestJS (`localhost:3000`):**
   Pastikan `backend/.env` sudah terisi kredensial PostgreSQL yang benar di laptopmu, lalu jalankan:
   ```powershell
   cd "D:\web panenara\backend"
   npm run start:dev
   ```

2. **Terminal 2 — Frontend React (`localhost:5173`):**
   ```powershell
   cd "D:\web panenara"
   npm run dev
   ```

3. Buka `http://localhost:5173` dan login menggunakan akun `admin` di database PostgreSQL.

### Kembali ke Mode Mock (opsional)

Ubah `.env` di root:
```env
VITE_USE_MOCK=true
```
Lalu restart `npm run dev`. Akun demo mock:
- **Admin Operasional**: `rina@panenara.id` / `admin123`
- **Super Admin**: `bagas@panenara.id` / `admin123`

## Build Produksi

```powershell
npm run build
npm run preview
```
