# JAGA

Catatan kerja yang sah untuk pekerja informal Indonesia. Setiap pekerjaan selesai tercatat sebagai entri buku kerja bergaya passbook — permanen, terverifikasi, bermartabat.

## Stack

Next.js 14 (App Router, Server Actions) + Supabase (Postgres, Auth, RLS) + Tailwind CSS + Framer Motion.

## Menjalankan secara lokal

1. `npm install`
2. Buat project di [Supabase](https://supabase.com), lalu jalankan `supabase/migrations/0001_init.sql` di SQL Editor.
3. Salin `.env.example` ke `.env.local` dan isi `NEXT_PUBLIC_SUPABASE_URL` serta `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Nonaktifkan \"Confirm email\" di Supabase Auth (untuk demo), atau gunakan magic link.
5. `npm run dev`

## Catatan lingkup demo

Autentikasi memakai email/kata sandi sebagai substitusi verifikasi nomor HP/WhatsApp (rencana produksi). Verifikasi KTP disimulasikan.
