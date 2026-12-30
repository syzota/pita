import React, { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft, Lock, Info, ShieldCheck } from 'lucide-react';
import { PitaLogo } from '../../components/common/PitaLogo';
import { SparkleStar, StickerTag } from '../../components/common/PlayfulAccents';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { FieldLabel, btnPrimaryClass, inputClass } from '../../components/common/UI';
import { ADMIN_ACCOUNT_CONFIG } from '../../config/adminAccount';

export const AdminLoginPage: React.FC = () => {
  const { currentUser, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  if (currentUser) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Mohon masukkan email/username dan kata sandi.');
      return;
    }
    const res = login(identifier, password);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    showToast('Berhasil masuk ke Dashboard', 'success', res.message);
    navigate('/admin');
  };

  const fillAdminCredentials = () => {
    setIdentifier(ADMIN_ACCOUNT_CONFIG.email);
    setPassword(ADMIN_ACCOUNT_CONFIG.password);
    setError('');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <div className="hidden lg:flex lg:w-[46%] bg-pastel-hero text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute -top-20 -right-16 w-72 h-72 rounded-full bg-[#E4C0F9]/30 pointer-events-none" />
        <div className="absolute -bottom-24 -left-16 w-80 h-80 rounded-full bg-[#B7D38A]/25 pointer-events-none" />
        <SparkleStar color="#B7D38A" size={28} className="absolute top-32 right-14" />

        <div className="relative z-10">
          <Link to="/">
            <PitaLogo inverted showSubtitle subtitle="Rumah Singgah Kanker Etam" size="lg" />
          </Link>
        </div>

        <div className="relative z-10 space-y-5 max-w-md">
          <StickerTag tone="lime" tilt="left">
            Portal Pengelola
          </StickerTag>
          <h1 className="font-display text-4xl leading-tight">
            Kelola rumah singgah jadi lebih mudah & rapi!
          </h1>
          <p className="text-sm text-white/90 leading-relaxed">
            Satu akun Admin tunggal untuk mengelola pengajuan singgah, data penyinggah, berita &
            dokumentasi, kisah survivor, transparansi donasi, dan konten website publik.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-white/80">
          <ShieldCheck className="w-4 h-4 text-[#B7D38A]" />
          <span>Autentikasi prototipe lokal • Konfigurasi di src/config/adminAccount.ts</span>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-16">
        <div className="w-full max-w-md mx-auto space-y-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#5C5C5C] hover:text-[#8D67B1] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Website Publik
          </Link>

          <div className="lg:hidden">
            <PitaLogo showSubtitle size="md" />
          </div>

          <div className="sticker-card rounded-[32px] p-7 sm:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-2xl bg-[#EAD6FF] text-[#6F4D91]">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-2xl text-[#292A29] leading-tight">
                  Masuk Admin
                </h2>
                <p className="text-xs text-[#737373]">Panel Pengelola Rumah Singgah Kanker Etam</p>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs text-rose-700 leading-relaxed"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <FieldLabel htmlFor="login-identifier" required>
                  Email atau Username
                </FieldLabel>
                <input
                  id="login-identifier"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={ADMIN_ACCOUNT_CONFIG.email}
                  className={inputClass}
                />
              </div>

              <div>
                <FieldLabel htmlFor="login-password" required>
                  Kata Sandi
                </FieldLabel>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className={`${inputClass} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#737373] hover:text-[#292A29] p-1"
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button type="submit" className={`${btnPrimaryClass} w-full py-3 mt-2`}>
                Masuk ke Dashboard
              </button>
            </form>
          </div>

          <div className="rounded-[24px] bg-white/90 border-2 border-[#EAD6FF] p-5 space-y-3 shadow-xs">
            <div className="flex items-start gap-2 text-xs text-[#5B3D78]">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#8D67B1]" />
              <span>
                <strong>Akun Admin Tunggal:</strong> Email/password dapat diubah kapan saja di file{' '}
                <code className="bg-[#FAF7FD] px-1.5 py-0.5 rounded">
                  src/config/adminAccount.ts
                </code>
                .
              </span>
            </div>
            <button
              type="button"
              onClick={fillAdminCredentials}
              className="w-full text-left px-4 py-3 rounded-2xl bg-[#FAF7FD] border border-[#EFEAF5] hover:border-[#8D67B1] transition-colors flex items-center justify-between gap-2 cursor-pointer"
            >
              <div>
                <p className="text-xs font-bold text-[#292A29]">
                  {ADMIN_ACCOUNT_CONFIG.roleLabel} ({ADMIN_ACCOUNT_CONFIG.email})
                </p>
                <p className="text-[11px] text-[#737373]">
                  Akses penuh seluruh modul dashboard
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#EAD6FF] text-[#5B3D78] shrink-0">
                Isi Otomatis
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
