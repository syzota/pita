/**
 * KONFIGURASI AKUN ADMIN TUNGGAL
 * ------------------------------------------------
 * Ubah nilai di bawah ini untuk mengganti email, username, nama tampilan,
 * atau kata sandi masuk Dashboard Admin (/admin/login).
 *
 * Catatan: Ini adalah autentikasi frontend lokal.
 * Untuk penggunaan produksi, hubungkan ke layanan autentikasi backend.
 */
export const ADMIN_ACCOUNT_CONFIG = {
  id: 'admin-utama',
  name: 'Admin PITA',
  email: 'admin@pita.id',
  username: 'admin',
  password: 'pita2026',
  roleLabel: 'Admin',
} as const;
