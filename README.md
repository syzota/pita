# PITA — Rumah Singgah Kanker Etam

Prototipe aplikasi web dan dashboard manajemen interaktif untuk **Rumah Singgah Kanker Etam**. Dibangun dengan React, TypeScript, Tailwind CSS v4, React Router, Lucide Icons, dan Recharts.

> **Penting (Mode Prototipe Akademik):** Aplikasi ini berjalan di sisi klien menggunakan data demonstrasi (1 item contoh per fitur) dan `localStorage` browser sebagai persistensi.

## Cara Menjalankan

```bash
npm install
npm run dev
```

Build produksi:

```bash
npm run build
```

## Akun Admin Tunggal & Cara Mengubahnya di Kode

Dashboard Admin (`/admin/login`) menggunakan **1 akun Admin tunggal** tanpa role bertingkat.

Untuk mengubah **email, username, nama tampilan, atau kata sandi**, silakan edit file:
- `src/config/adminAccount.ts` (objek `ADMIN_ACCOUNT_CONFIG`)

Kredensial demonstrasi default saat ini:
- **Email / Username:** `admin@pita.demo` / `admin`
- **Kata Sandi:** `pita2026`
- **Peran:** `Admin`
