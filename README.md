# JAGA

Catatan kerja yang sah untuk pekerja informal Indonesia. Setiap pekerjaan selesai tercatat sebagai entri buku kerja bergaya passbook — permanen, terverifikasi, bermartabat.

## Arsitektur

- **Frontend**: Next.js 14 (App Router) + Tailwind CSS + Framer Motion — UI terhubung ke backend lewat `app/actions.ts` + `lib/api.ts` (cookie JWT `jaga_token`).
- **Backend**: Express.js + SQLite (better-sqlite3) + JWT di folder `server/` — REST API lengkap dengan pemeriksaan kepemilikan di setiap route.

## Menjalankan (wajib dua proses)

**Terminal 1 — backend**

```bash
cd server
npm install
npm run dev
```

API: http://localhost:4000 — cek `GET /api/health` (`google_oauth: true` jika kredensial Google terisi).

**Terminal 2 — frontend**

```bash
npm install
npm run dev
```

Buka http://localhost:3000.

Variabel frontend: `API_URL` / `NEXT_PUBLIC_API_URL` (default `http://localhost:4000`).  
Variabel backend: lihat `server/.env.example` — salin ke `server/.env`.

## Ringkasan API

| Metode | Endpoint | Akses |
|---|---|---|
| POST | `/api/auth/signup` · `/api/auth/login` | publik |
| GET/PATCH | `/api/auth/me` | login |
| GET | `/api/jobs` · `/api/jobs/:id` | publik (hanya published) |
| POST/PATCH | `/api/jobs` · `/api/jobs/:id` | employer pemilik |
| POST | `/api/jobs/:id/apply` | worker |
| GET | `/api/jobs/:id/applications` | employer pemilik |
| GET | `/api/applications/mine` | worker |
| POST | `/api/applications/:id/accept` · `/reject` | employer pemilik (accept membuat kesepakatan berkode `JAG-YYYY-XXXXXX`) |
| GET/POST | `/api/agreements/:id` · `/complete` · `/ratings` | hanya dua pihak; rating hanya setelah `completed`, sekali per penilai |
| GET/POST | `/api/conversations` · `/:id/messages` | hanya dua pihak |
| GET | `/api/workers` · `/api/workers/:id` | publik (pekerja aktif + jejak) |
| GET | `/api/jobs/mine` | employer |
| GET | `/api/applications/incoming` | employer |
| GET | `/api/agreements` | kedua peran (milik sendiri) |

## Keamanan & manajemen data

- Kata sandi di-hash dengan bcrypt; sesi memakai JWT 7 hari.
- Setiap aturan RLS lama dipetakan ke pemeriksaan eksplisit di route: kepemilikan lowongan, keterlibatan pihak pada lamaran/kesepakatan/pesan, dan constraint unik di level database (satu lamaran per lowongan, satu penilaian per pihak).
- Kalkulator Upah Wajar divalidasi ulang di server — lowongan di bawah standar ditolak dengan pesan perbaikan.

## Masuk dengan Google (OAuth sungguhan)

Tombol \"Lanjutkan dengan Google\" memakai Authorization Code Flow asli lewat backend Express.

1. Buka [Google Cloud Console](https://console.cloud.google.com) → **APIs & Services → OAuth consent screen** (External, isi nama aplikasi).
2. **Credentials → Create Credentials → OAuth client ID → Web application** (bukan Desktop/Android):
   - **Authorized JavaScript origins** (hapus example.com dulu):
     ```
     http://localhost:3000
     ```
   - **Authorized redirect URIs** (hapus example.com dulu):
     ```
     http://localhost:3000/auth/google/callback
     ```
3. Salin Client ID & Secret ke `server/.env`:
   ```
   GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=xxxx
   GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback
   ```
4. Jalankan backend + frontend, klik tombol Google di `/masuk` atau `/daftar`.

Alur: tombol → consent Google → callback Next.js (`/auth/google/callback`) → backend menukar code → JWT cookie → area sesuai peran.

## Catatan lingkup demo

Autentikasi email/kata sandi adalah substitusi verifikasi nomor HP/WhatsApp (rencana produksi). Verifikasi KTP disimulasikan.
