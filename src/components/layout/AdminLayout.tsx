import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  Newspaper,
  HeartHandshake,
  Wallet,
  PackageOpen,
  FileEdit,
  Settings,
  LogOut,
  Menu,
  X,
  Home,
  MessageCircle,
  Sun,
  Moon,
} from 'lucide-react';
import { PitaLogo } from '../common/PitaLogo';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useTheme } from '../../context/ThemeContext';

interface NavEntry {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
  badge?: number;
  group: string;
}

export const AdminLayout: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const { db } = useData();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pendingCount = db.applications.filter(
    (a) => a.status === 'Menunggu Verifikasi'
  ).length;

  const navItems: NavEntry[] = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true, group: 'Utama' },
    {
      to: '/admin/pengajuan',
      label: 'Pengajuan Singgah',
      icon: ClipboardList,
      badge: pendingCount > 0 ? pendingCount : undefined,
      group: 'Operasional',
    },
    { to: '/admin/penyinggah', label: 'Data Penyinggah', icon: Users, group: 'Operasional' },
    { to: '/admin/berita', label: 'Berita & Dokumentasi', icon: Newspaper, group: 'Konten Publik' },
    { to: '/admin/kisah', label: 'Kisah Survivor', icon: HeartHandshake, group: 'Konten Publik' },
    { to: '/admin/kebutuhan', label: 'Kebutuhan Mendesak', icon: PackageOpen, group: 'Konten Publik' },
    { to: '/admin/donasi', label: 'Transparansi Donasi', icon: Wallet, group: 'Keuangan' },
    { to: '/admin/konten', label: 'Manajemen Konten', icon: FileEdit, group: 'Konfigurasi' },
    { to: '/admin/pengaturan', label: 'Pengaturan Website', icon: Settings, group: 'Konfigurasi' },
    { to: '/admin/whatsapp', label: 'Template WhatsApp', icon: MessageCircle, group: 'Konfigurasi' },
  ];

  const groups = Array.from(new Set(navItems.map((i) => i.group)));

  const currentNav = navItems.find((i) =>
    i.end ? location.pathname === i.to : location.pathname.startsWith(i.to)
  );

  React.useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  if (!currentUser) return null;

  const initials = currentUser.name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white text-[#292A29] border-r-2 border-[#EFEAF5]">
      <div className="px-5 h-[72px] flex items-center justify-between border-b border-[#EFEAF5] shrink-0">
        <Link to="/admin" className="focus-visible:outline-offset-2 rounded-xl">
          <PitaLogo size="sm" showSubtitle subtitle="Panel Admin PITA" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-2 rounded-full bg-[#FAF7FD] text-[#6F4D91] hover:bg-[#EAD6FF]"
          aria-label="Tutup sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav
        aria-label="Navigasi admin"
        className="flex-1 overflow-y-auto subtle-scroll px-3 py-4 space-y-5"
      >
        {groups.map((group) => (
          <div key={group}>
            <p className="px-3 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8D67B1]/80">
              {group}
            </p>
            <div className="space-y-1">
              {navItems
                .filter((i) => i.group === group)
                .map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        `flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl text-[13.5px] font-semibold transition-all ${
                          isActive
                            ? 'bg-[#8D67B1] text-white shadow-[0_3px_0_#6C4B8B]'
                            : 'text-[#525252] hover:bg-[#F6F0FA] hover:text-[#6F4D91]'
                        }`
                      }
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge !== undefined && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#B7D38A] text-[#233221]">
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Profile & Theme Toggle */}
      <div className="p-3 border-t border-[#EFEAF5] space-y-2 shrink-0">
        <button
          type="button"
          onClick={toggleTheme}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-2xl bg-[#EDF4E9] text-[#28422E] text-xs font-bold cursor-pointer hover:bg-[#DCEBD4] transition-colors"
        >
          {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          {isDark ? 'Mode Terang' : 'Mode Gelap'}
        </button>

        <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-2xl bg-[#FAF7FD] border border-[#EFEAF5]">
          <div className="w-9 h-9 rounded-xl bg-[#EAD6FF] text-[#5B3D78] font-bold text-xs flex items-center justify-center shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#292A29] truncate">{currentUser.name}</p>
            <p className="text-[11px] font-medium text-[#5D8B68] truncate">
              {currentUser.roleLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="p-1.5 rounded-xl bg-white text-[#8D67B1] hover:bg-rose-50 hover:text-rose-600 transition-colors border border-[#EFEAF5] cursor-pointer"
            title="Keluar"
            aria-label="Keluar dari dashboard"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex text-[#292A29]">
      <aside className="hidden lg:block w-[268px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#2E2738]/40 backdrop-blur-[2px]"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[274px] max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Admin Header (Mobile pill top bar removed per revision; sidebar drawer handles mobile nav) */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b-2 border-[#EFEAF5]">
          <div className="h-[72px] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden w-10 h-10 rounded-full border-2 border-[#EAD6FF] bg-white text-[#6F4D91] flex items-center justify-center cursor-pointer"
                aria-label="Buka menu sidebar"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="font-display text-xl sm:text-2xl text-[#292A29] truncate leading-tight">
                  {currentNav?.label || 'Dashboard Admin'}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                title={isDark ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
                aria-label={isDark ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
                className="w-10 h-10 rounded-full bg-[#FAF7FD] hover:bg-[#EAD6FF] text-[#6F4D91] flex items-center justify-center transition-colors border-2 border-white shadow-xs cursor-pointer"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <Link
                to="/"
                target="_blank"
                title="Lihat Website Publik"
                aria-label="Lihat Website Publik"
                className="w-10 h-10 rounded-full bg-[#B7D38A]/65 hover:bg-[#B7D38A] text-[#233221] flex items-center justify-center transition-colors border-2 border-white shadow-xs"
              >
                <Home className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Keluar"
                aria-label="Keluar dari dashboard"
                className="w-10 h-10 rounded-full bg-[#EAD6FF]/65 hover:bg-[#E4C0F9] text-[#5B3D78] flex items-center justify-center transition-colors border-2 border-white shadow-xs cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
