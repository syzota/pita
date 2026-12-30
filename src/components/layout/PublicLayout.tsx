import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  MessageCircle,
  Instagram,
  Facebook,
  MapPin,
  Clock,
  Lock,
  ArrowRight,
  ExternalLink,
  Sun,
  Moon,
  BellRing,
  Code2,
} from 'lucide-react';
import { PitaLogo } from '../common/PitaLogo';
import { useData } from '../../context/DataContext';
import { useTheme } from '../../context/ThemeContext';
import { buildWhatsAppUrl } from '../../utils/format';
import { btnPrimaryClass } from '../common/UI';

const NAV_ITEMS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/tentang-kami', label: 'Tentang Kami' },
  { to: '/program-fasilitas', label: 'Program & Fasilitas' },
  { to: '/berita', label: 'Berita' },
  { to: '/kisah-survivor', label: 'Kisah Survivor' },
  { to: '/transparansi-donasi', label: 'Transparansi' },
  { to: '/#kontak', label: 'Kontak', isHash: true },
];

export const PublicLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dismissedNotif, setDismissedNotif] = useState(false);
  const { db, publicNeeds } = useData();
  const { isDark, toggleTheme } = useTheme();
  const { contact } = db.settings;
  const location = useLocation();
  const [contactInView, setContactInView] = useState(false);
  const skipObserverUntil = React.useRef<number>(0);

  const isHomeRoute = location.pathname === '/';
  const isContactActive = isHomeRoute && contactInView;

  const activeUrgentNeeds = publicNeeds.filter((n) => !n.fulfilled);
  const topNeed = activeUrgentNeeds[0];

  const waHref = buildWhatsAppUrl(
    contact.whatsappNumber,
    'Halo Admin PITA – Rumah Singgah Kanker Etam, saya ingin bertanya mengenai informasi rumah singgah.'
  );

  const devWaHref = buildWhatsAppUrl(
    contact.developerWhatsappNumber || contact.whatsappNumber,
    'Halo Developer Website PITA – Rumah Singgah Kanker Etam, saya ingin menghubungi terkait pengembangan/dukungan teknis website.'
  );

  React.useEffect(() => {
    setMobileOpen(false);
    if (location.hash === '#kontak' || location.hash === '#kebutuhan-mendesak') {
      const id = location.hash.replace('#', '');
      if (id === 'kontak') setContactInView(true);
      skipObserverUntil.current = Date.now() + 900;
      window.setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else if (location.hash) {
      const id = location.hash.replace('#', '');
      window.setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      setContactInView(false);
      skipObserverUntil.current = Date.now() + 500;
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.pathname, location.hash]);

  React.useEffect(() => {
    if (!isHomeRoute) {
      setContactInView(false);
      return;
    }
    const target = document.getElementById('kontak');
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (Date.now() < skipObserverUntil.current) return;
        setContactInView(entry.isIntersecting);
      },
      { threshold: 0.25 }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [isHomeRoute]);

  return (
    <div className="min-h-screen flex flex-col text-[#292A29]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[120] focus:px-4 focus:py-2 focus:rounded-full focus:bg-[#8D67B1] focus:text-white focus:text-sm focus:font-medium"
      >
        Langsung ke konten utama
      </a>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b-2 border-[#EFEAF5] shadow-[0_4px_20px_-8px_rgba(141,103,177,0.12)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[72px] gap-3">
            <Link to="/" className="shrink-0 focus-visible:outline-offset-4 rounded-xl">
              {db.settings.brand.logoDataUrl ? (
                <span className="inline-flex items-center gap-2.5">
                  <img
                    src={db.settings.brand.logoDataUrl}
                    alt="Logo PITA"
                    className="h-10 w-10 rounded-xl object-contain"
                  />
                  <span className="flex flex-col leading-none">
                    <span className="font-display font-bold text-2xl text-[#8D67B1]">PITA</span>
                    <span className="text-[11px] font-medium text-[#5C5C5C] mt-0.5 hidden sm:block">
                      Rumah Singgah Kanker Etam
                    </span>
                  </span>
                </span>
              ) : (
                <PitaLogo showSubtitle size="md" />
              )}
            </Link>

            {/* Desktop Pill Navigation */}
            <nav
              aria-label="Navigasi utama"
              className="hidden lg:flex items-center gap-0.5 xl:gap-1 bg-[#FAF7FD] border border-[#EFEAF5] p-1 rounded-full"
            >
              {NAV_ITEMS.map((item) =>
                item.isHash ? (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => {
                      setContactInView(true);
                      skipObserverUntil.current = Date.now() + 900;
                      const el = document.getElementById('kontak');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`px-2.5 xl:px-3.5 py-1.5 rounded-full text-[13px] xl:text-sm font-semibold transition-all whitespace-nowrap ${
                      isContactActive
                        ? 'bg-[#8D67B1] text-white shadow-xs'
                        : 'text-[#5C5C5C] hover:text-[#8D67B1] hover:bg-white'
                    }`}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => {
                      if (item.to === '/') {
                        setContactInView(false);
                        skipObserverUntil.current = Date.now() + 700;
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    className={({ isActive }) => {
                      const highlighted =
                        item.to === '/' ? isActive && !isContactActive : isActive;
                      return `px-2.5 xl:px-3.5 py-1.5 rounded-full text-[13px] xl:text-sm font-semibold transition-all whitespace-nowrap ${
                        highlighted
                          ? 'bg-[#8D67B1] text-white shadow-xs'
                          : 'text-[#5C5C5C] hover:text-[#8D67B1] hover:bg-white'
                      }`;
                    }}
                  >
                    {item.label}
                  </NavLink>
                )
              )}
            </nav>

            {/* Right Actions: Ajukan Singgah + Dark Mode Toggle + Mobile Drawer Trigger (Profile icon removed per revision) */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden sm:block">
                <Link
                  to="/ajukan-singgah"
                  className={`${btnPrimaryClass} px-4 xl:px-5 py-2 text-[13px] xl:text-sm whitespace-nowrap`}
                >
                  Ajukan Singgah
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                title={isDark ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
                aria-label={isDark ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
                className="w-10 h-10 rounded-full bg-[#EAD6FF]/65 hover:bg-[#8D67B1] text-[#6F4D91] hover:text-white flex items-center justify-center transition-colors border-2 border-white shadow-xs cursor-pointer shrink-0"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="lg:hidden w-10 h-10 rounded-full border-2 border-[#EAD6FF] bg-white text-[#6F4D91] hover:bg-[#F6F0FA] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile / Navigation Sidebar Drawer (Includes Login Admin!) */}
        {mobileOpen && (
          <div className="lg:hidden border-t-2 border-[#EFEAF5] bg-white">
            <nav
              aria-label="Navigasi seluler"
              className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col gap-1.5"
            >
              {NAV_ITEMS.map((item) =>
                item.isHash ? (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => {
                      setContactInView(true);
                      setMobileOpen(false);
                      const el = document.getElementById('kontak');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`px-4 py-3 rounded-2xl text-[15px] font-semibold transition-all ${
                      isContactActive
                        ? 'bg-[#8D67B1] text-white'
                        : 'text-[#292A29] hover:bg-[#F6F0FA] hover:text-[#8D67B1]'
                    }`}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => {
                      if (item.to === '/') {
                        setContactInView(false);
                        skipObserverUntil.current = Date.now() + 700;
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    className={({ isActive }) => {
                      const highlighted =
                        item.to === '/' ? isActive && !isContactActive : isActive;
                      return `px-4 py-3 rounded-2xl text-[15px] font-semibold transition-all ${
                        highlighted
                          ? 'bg-[#8D67B1] text-white'
                          : 'text-[#292A29] hover:bg-[#F6F0FA]'
                      }`;
                    }}
                  >
                    {item.label}
                  </NavLink>
                )
              )}

              <div className="pt-3 mt-2 border-t border-[#EFEAF5] flex flex-col gap-2.5">
                <Link
                  to="/ajukan-singgah"
                  className={`${btnPrimaryClass} justify-center py-3 text-[15px]`}
                >
                  Ajukan Singgah
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/admin"
                    className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#EAD6FF] bg-[#FAF7FD] text-[#5B3D78] text-sm font-semibold px-4 py-2.5"
                  >
                    <Lock className="w-4 h-4" />
                    Login Admin
                  </Link>
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#C2D8B6] bg-[#EDF4E9] text-[#28422E] text-sm font-semibold px-4 py-2.5 cursor-pointer"
                  >
                    {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                    {isDark ? 'Mode Terang' : 'Mode Gelap'}
                  </button>
                </div>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Compact Urgent Needs Notification Bar (Always clickable even if hash already matches) */}
      {topNeed && !dismissedNotif && (
        <div className="urgent-notif-bar bg-[#EDF4E9] border-b border-[#C2D8B6] px-4 py-2">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 text-xs sm:text-[13px]">
            <Link
              to="/#kebutuhan-mendesak"
              onClick={(e) => {
                if (location.pathname === '/') {
                  e.preventDefault();
                  const el = document.getElementById('kebutuhan-mendesak');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              className="flex-1 flex items-center gap-2 min-w-0 py-0.5 text-[#233221] hover:text-[#486E51] transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-rose-200 text-rose-700 font-bold text-[11px] shrink-0">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-urgent-beacon" />
                <BellRing className="w-3 h-3" />
                {topNeed.priority}
              </span>
              <span className="font-semibold truncate">
                Kebutuhan saat ini: {topNeed.name} ({topNeed.unitInfo})
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 font-bold text-[#5D8B68] underline underline-offset-2 shrink-0">
                Lihat detail <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setDismissedNotif(true)}
              className="p-1 rounded-full text-[#546353] hover:bg-white/60 shrink-0 cursor-pointer"
              aria-label="Tutup notifikasi kebutuhan"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      {/* Floating WhatsApp Pill Button */}
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#5D8B68] hover:bg-[#486E51] text-white font-semibold text-sm px-5 py-3 shadow-[0_6px_0_#3E6247,0_12px_28px_rgba(93,139,104,0.38)] hover:-translate-y-0.5 active:translate-y-0 transition-all"
        aria-label="Chat WhatsApp dengan Admin PITA"
      >
        <MessageCircle className="w-4 h-4 fill-white/20" />
        <span>Chat WhatsApp</span>
      </a>

      {/* Footer */}
      <footer className="mt-20 bg-[#2E2738] text-[#F1ECF7] rounded-t-[36px] relative overflow-hidden">
        <div
          className="absolute -top-24 -right-16 w-72 h-72 rounded-full bg-[#8D67B1]/25 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute bottom-0 -left-20 w-72 h-72 rounded-full bg-[#B7D38A]/15 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-24 sm:pb-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 space-y-4">
              <PitaLogo inverted showSubtitle size="md" />
              <p className="text-sm text-[#D7CDE2] leading-relaxed max-w-sm">
                {db.organization.shortDescription}
              </p>
              <div className="flex items-center gap-2.5 pt-1">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp Rumah Singgah Kanker Etam"
                  className="p-2.5 rounded-full bg-white/12 hover:bg-[#5D8B68] text-white transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
                <a
                  href={contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram Rumah Singgah Kanker Etam"
                  className="p-2.5 rounded-full bg-white/12 hover:bg-[#8D67B1] text-white transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href={contact.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook Rumah Singgah Kanker Etam"
                  className="p-2.5 rounded-full bg-white/12 hover:bg-[#8D67B1] text-white transition-colors"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-2">
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-[#B7D38A] mb-4">
                Navigasi
              </h3>
              <ul className="space-y-2.5 text-sm text-[#E0D8EA]">
                <li><Link to="/" className="hover:text-white transition-colors">Beranda</Link></li>
                <li><Link to="/tentang-kami" className="hover:text-white transition-colors">Tentang Kami</Link></li>
                <li><Link to="/program-fasilitas" className="hover:text-white transition-colors">Program & Fasilitas</Link></li>
                <li><Link to="/berita" className="hover:text-white transition-colors">Berita & Pengumuman</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-[#B7D38A] mb-4">
                Layanan
              </h3>
              <ul className="space-y-2.5 text-sm text-[#E0D8EA]">
                <li><Link to="/ajukan-singgah" className="hover:text-white transition-colors">Ajukan Singgah</Link></li>
                <li><Link to="/kisah-survivor" className="hover:text-white transition-colors">Kisah Survivor</Link></li>
                <li><Link to="/transparansi-donasi" className="hover:text-white transition-colors">Transparansi Donasi</Link></li>
                <li>
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-1.5 text-[#E4C0F9] hover:text-white transition-colors"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Login Admin
                  </Link>
                </li>
              </ul>
            </div>

            {/* Clickable Google Maps Address & Contact */}
            <div className="lg:col-span-4 space-y-3">
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-[#B7D38A] mb-4">
                Alamat & Kontak
              </h3>
              <div className="flex items-start gap-2.5 text-sm text-[#E0D8EA]">
                <MapPin className="w-4 h-4 shrink-0 mt-1 text-[#B7D38A]" />
                <a
                  href={contact.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white hover:underline underline-offset-4 transition-colors inline-flex items-start gap-1.5 group"
                  title="Buka lokasi di Google Maps"
                >
                  <span>
                    {contact.address}, {contact.city}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0 mt-1 text-[#B7D38A] opacity-80 group-hover:opacity-100" />
                </a>
              </div>
              <div className="flex items-start gap-2.5 text-sm text-[#E0D8EA]">
                <MessageCircle className="w-4 h-4 shrink-0 mt-1 text-[#B7D38A]" />
                <a href={waHref} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  {contact.whatsappDisplay}
                </a>
              </div>
              <div className="flex items-start gap-2.5 text-sm text-[#E0D8EA]">
                <Clock className="w-4 h-4 shrink-0 mt-1 text-[#B7D38A]" />
                <span>{contact.operatingHours}</span>
              </div>
            </div>
          </div>

          {/* Bottom Bar + Developer Credit WhatsApp Button */}
          <div className="mt-12 pt-6 border-t border-white/12 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-[#C2B6CF]">
            <div className="space-y-1">
              <p>© {new Date().getFullYear()} PITA — Rumah Singgah Kanker Etam. Seluruh hak cipta dilindungi.</p>
              <p>Ruang informasi layanan singgah, transparansi donasi, dan dukungan bagi pasien beserta keluarga.</p>
            </div>
            <a
              href={devWaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white/12 hover:bg-[#8D67B1] border border-white/20 text-white font-semibold px-4 py-2 transition-colors shrink-0"
            >
              <Code2 className="w-3.5 h-3.5 text-[#B7D38A]" />
              <span>Dikembangkan oleh {contact.developerName || 'Tim Developer'}</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#5D8B68] text-white text-[11px]">
                <MessageCircle className="w-3 h-3" />
                WA Developer
              </span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
