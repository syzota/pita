import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  MapPin,
  MessageCircle,
  Instagram,
  Facebook,
  Clock,
  ExternalLink,
  Calendar,
  UserCheck,
  Sparkles,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import {
  ImageWithFallback,
  StatusBadge,
  getPriorityTone,
  btnLimeClass,
  btnOutlineClass,
  btnPrimaryClass,
  btnSageClass,
} from '../../components/common/UI';
import { ProgramCardsPreview } from '../../components/common/ProgramCardsPreview';
import {
  StickerTag,
  WavyLine,
  SparkleStar,
  ScallopStickerBadge,
} from '../../components/common/PlayfulAccents';
import {
  buildGoogleMapsEmbedUrl,
  buildWhatsAppUrl,
  formatDateId,
  formatRupiah,
} from '../../utils/format';

export const HomePage: React.FC = () => {
  const {
    db,
    publicNews,
    publicStories,
    publicNeeds,
    publicFinancialSummary,
  } = useData();
  const { organization, settings } = db;
  const { homepage, contact } = settings;

  const featuredNews = publicNews.filter((n) => n.featured).slice(0, 3);
  const displayNews = featuredNews.length > 0 ? featuredNews : publicNews.slice(0, 3);

  const featuredStories = publicStories.filter((s) => s.featured).slice(0, 3);
  const displayStories =
    featuredStories.length > 0 ? featuredStories : publicStories.slice(0, 3);

  const featuredNeeds = publicNeeds
    .filter((n) => n.featured && !n.fulfilled)
    .slice(0, 4);
  const displayNeeds =
    featuredNeeds.length > 0
      ? featuredNeeds
      : publicNeeds.filter((n) => !n.fulfilled).slice(0, 4);

  const waHref = buildWhatsAppUrl(
    contact.whatsappNumber,
    'Halo Admin PITA – Rumah Singgah Kanker Etam, saya ingin mendapatkan informasi lebih lanjut mengenai layanan rumah singgah.'
  );

  const { totalIncome, totalExpenses, balance } = publicFinancialSummary;
  const expenseRatio =
    totalIncome > 0 ? Math.min(100, Math.round((totalExpenses / totalIncome) * 100)) : 0;

  const sectionRenderers: Record<string, React.ReactNode> = {
    // Bagian "Tentang Kami" dibuka khusus melalui menu/tombol menuju halaman /tentang-kami
    about: null,

    programs: homepage.showPrograms && (
      <section key="programs" className="py-8 lg:py-11">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative text-center max-w-2xl mx-auto mb-8">
            <SparkleStar
              color="#B7D38A"
              size={24}
              className="hidden sm:block absolute -top-2 left-4"
            />
            <SparkleStar
              color="#E4C0F9"
              size={20}
              className="hidden sm:block absolute top-6 right-2"
            />
            <StickerTag tone="lavender" tilt="left" className="mb-3">
              Program & Fasilitas
            </StickerTag>
            <h2 className="font-display text-3xl sm:text-4xl text-[#292A29] leading-tight">
              Dukungan hangat yang bikin hati lebih tenang
            </h2>
            <WavyLine color="#8D67B1" className="mx-auto mt-3" />
          </div>

          <ProgramCardsPreview programs={organization.programs} columns="4" />

          <div className="text-center mt-8">
            <Link to="/program-fasilitas" className={btnOutlineClass}>
              Lihat Fasilitas & Persyaratan
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    ),

    needs: homepage.showNeeds && displayNeeds.length > 0 && (
      <section key="needs" id="kebutuhan-mendesak" className="py-12 lg:py-16 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative bg-pastel-sage-panel rounded-[36px] border-2 border-white shadow-[0_14px_40px_-14px_rgba(93,139,104,0.22)] p-6 sm:p-10 lg:p-12 overflow-hidden">
            {/* Ambient playful blobs */}
            <div
              className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-[#EAD6FF]/55 blur-2xl animate-gentle-bob"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-[#B7D38A]/45 blur-2xl"
              aria-hidden="true"
            />
            <SparkleStar
              color="#FFFFFF"
              size={26}
              className="hidden sm:block absolute top-8 right-10"
            />

            <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-28">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border-2 border-[#C2D8B6] shadow-xs -rotate-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-urgent-beacon" />
                  <span className="text-xs font-bold uppercase tracking-[0.1em] text-[#28422E]">
                    Kebutuhan Mendesak
                  </span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl text-[#292A29] leading-tight">
                  Uluran kecil untuk rumah yang penuh kehangatan
                </h2>
                <WavyLine color="#5D8B68" />
                <p className="text-[15px] text-[#3F4D40] leading-relaxed">
                  Daftar berikut adalah kebutuhan harian yang dikelola pengurus.
                  Setiap bantuan langsung dipakai untuk kenyamanan pasien dan keluarga.
                </p>
                <div className="pt-2">
                  <a
                    href={buildWhatsAppUrl(
                      contact.whatsappNumber,
                      'Halo Admin PITA, saya ingin bertanya tentang penyaluran bantuan kebutuhan mendesak.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${btnSageClass} py-3`}
                  >
                    <MessageCircle className="w-4 h-4" />
                    Tanya Cara Berbagi
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
                {displayNeeds.map((need, idx) => {
                  const isUrgent = need.priority === 'Mendesak';
                  const isPriority = need.priority === 'Prioritas';
                  return (
                    <article
                      key={need.id}
                      style={{ animationDelay: `${idx * 100}ms` }}
                      className="group animate-need-enter relative bg-white rounded-[26px] border-2 border-white shadow-[0_8px_24px_-6px_rgba(93,139,104,0.16)] overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl"
                    >
                      <div
                        className={`h-2 w-full ${
                          isUrgent
                            ? 'urgent-bar-shimmer'
                            : isPriority
                            ? 'priority-bar-shimmer'
                            : 'bg-[#C2D8B6]'
                        }`}
                      />
                      <div className="p-6 flex-1 flex flex-col">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <div className="inline-flex items-center gap-2">
                            {isUrgent && (
                              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-urgent-beacon shrink-0" />
                            )}
                            <StatusBadge
                              label={need.priority}
                              tone={getPriorityTone(need.priority)}
                            />
                          </div>
                          <span className="text-[11px] font-semibold text-[#5D8B68] bg-[#EDF4E9] px-2.5 py-0.5 rounded-full">
                            {need.unitInfo}
                          </span>
                        </div>
                        <h3 className="font-display text-xl sm:text-2xl text-[#292A29] group-hover:text-[#5D8B68] transition-colors mb-2">
                          {need.name}
                        </h3>
                        <p className="text-sm text-[#5C5C5C] leading-relaxed">
                          {need.description}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    ),

    news: homepage.showNews && displayNews.length > 0 && (
      <section key="news" className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative text-center max-w-2xl mx-auto mb-10">
            <SparkleStar
              color="#8D67B1"
              size={22}
              className="hidden sm:block absolute top-0 right-6"
            />
            <StickerTag tone="lime" tilt="right" className="mb-3">
              Berita & Pengumuman
            </StickerTag>
            <h2 className="font-display text-3xl sm:text-4xl text-[#292A29]">
              Kabar terbaru dari rumah singgah
            </h2>
            <WavyLine color="#B7D38A" className="mx-auto mt-3" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {displayNews[0] && (
              <article className="lg:col-span-7 sticker-card rounded-[30px] overflow-hidden group flex flex-col">
                <Link
                  to={`/berita/${displayNews[0].slug}`}
                  className="block aspect-[16/10] bg-[#F3F1ED] overflow-hidden"
                >
                  <ImageWithFallback
                    src={displayNews[0].coverImage}
                    alt={displayNews[0].title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    fallbackLabel={displayNews[0].category}
                  />
                </Link>
                <div className="p-6 sm:p-7 flex-1 flex flex-col">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#737373] mb-3">
                    <StatusBadge label={displayNews[0].category} tone="purple" />
                    <span className="inline-flex items-center gap-1 font-medium">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDateId(displayNews[0].publishedAt)}
                    </span>
                  </div>
                  <Link to={`/berita/${displayNews[0].slug}`}>
                    <h3 className="font-display text-2xl sm:text-3xl text-[#292A29] group-hover:text-[#8D67B1] transition-colors leading-snug mb-2">
                      {displayNews[0].title}
                    </h3>
                  </Link>
                  <p className="text-sm sm:text-[15px] text-[#5C5C5C] leading-relaxed mb-5 flex-1">
                    {displayNews[0].excerpt}
                  </p>
                  <Link
                    to={`/berita/${displayNews[0].slug}`}
                    className={`${btnPrimaryClass} self-start text-xs px-5 py-2`}
                  >
                    Baca Selengkapnya
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            )}

            <div className="lg:col-span-5 flex flex-col gap-5">
              {displayNews.slice(1).map((item) => (
                <article
                  key={item.id}
                  className="sticker-card rounded-[26px] p-4 flex gap-4 group hover:-translate-y-1 transition-all duration-300"
                >
                  <Link
                    to={`/berita/${item.slug}`}
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-[#F3F1ED] shrink-0"
                  >
                    <ImageWithFallback
                      src={item.coverImage}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      fallbackLabel={item.category}
                    />
                  </Link>
                  <div className="min-w-0 flex-1 flex flex-col">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <StatusBadge label={item.category} tone="sage" />
                    </div>
                    <Link to={`/berita/${item.slug}`}>
                      <h3 className="font-display text-lg text-[#292A29] group-hover:text-[#8D67B1] transition-colors leading-snug line-clamp-2">
                        {item.title}
                      </h3>
                    </Link>
                    <p className="text-xs text-[#737373] mt-1 line-clamp-2 leading-relaxed">
                      {item.excerpt}
                    </p>
                    <span className="text-[11px] font-medium text-[#8D67B1] mt-auto pt-2">
                      {formatDateId(item.publishedAt)}
                    </span>
                  </div>
                </article>
              ))}

              <div className="mt-auto pt-1 text-center lg:text-left">
                <Link to="/berita" className={btnOutlineClass}>
                  Lihat Semua Berita
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    ),

    stories: homepage.showStories && displayStories.length > 0 && (
      <section key="stories" className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative bg-pastel-lavender-panel rounded-[36px] border-2 border-white shadow-[0_14px_40px_-14px_rgba(141,103,177,0.2)] p-6 sm:p-10 lg:p-12 overflow-hidden">
            <SparkleStar
              color="#FFFFFF"
              size={28}
              className="hidden sm:block absolute top-8 left-10"
            />
            <SparkleStar
              color="#B7D38A"
              size={22}
              className="hidden sm:block absolute bottom-8 right-10"
            />

            <div className="text-center max-w-2xl mx-auto mb-10">
              <StickerTag tone="white" tilt="left" className="mb-3">
                Kisah Survivor & Keluarga
              </StickerTag>
              <h2 className="font-display text-3xl sm:text-4xl text-[#292A29]">
                Cerita kecil tentang ketabahan & harapan
              </h2>
              <WavyLine color="#8D67B1" className="mx-auto mt-3" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {displayStories.map((story) => (
                <article
                  key={story.id}
                  className="bg-white rounded-[28px] border-2 border-white p-4 shadow-[0_8px_24px_-8px_rgba(141,103,177,0.16)] flex flex-col group hover:-translate-y-1.5 transition-all duration-300"
                >
                  <Link
                    to={`/kisah-survivor/${story.slug}`}
                    className="block aspect-[4/3] rounded-[20px] overflow-hidden bg-[#F3E8FF] mb-4"
                  >
                    <ImageWithFallback
                      src={story.photo}
                      alt={story.displayName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      fallbackLabel={story.displayName}
                    />
                  </Link>
                  <p className="text-[14.5px] font-medium text-[#292A29] leading-relaxed mb-4 flex-1 px-1">
                    {story.excerpt}
                  </p>
                  <div className="px-3 py-2.5 rounded-2xl bg-[#FAF7FD] flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#292A29] truncate">
                        {story.displayName}
                      </p>
                      <p className="text-[11px] text-[#6E5C7C] truncate">{story.subtitle}</p>
                    </div>
                    <Link
                      to={`/kisah-survivor/${story.slug}`}
                      className="px-3 py-1.5 rounded-full bg-[#EAD6FF] hover:bg-[#8D67B1] text-[#5B3D78] hover:text-white text-xs font-bold transition-colors shrink-0"
                    >
                      Baca
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            <div className="text-center mt-8">
              <Link to="/kisah-survivor" className={btnPrimaryClass}>
                Lihat Semua Kisah
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    ),

    donation: homepage.showDonationPreview && (
      <section key="donation" className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="sticker-card rounded-[36px] p-6 sm:p-10 lg:p-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
              <div>
                <StickerTag tone="sage" tilt="right" className="mb-3">
                  Transparansi Donasi
                </StickerTag>
                <h2 className="font-display text-3xl sm:text-4xl text-[#292A29] leading-tight">
                  Pengelolaan dana terbuka & jelas
                </h2>
                <p className="text-sm text-[#5C5C5C] mt-2 max-w-xl leading-relaxed">
                  Dihitung otomatis dari transaksi yang disetujui untuk publik, tanpa
                  menampilkan identitas pribadi donatur.
                </p>
              </div>
              <Link to="/transparansi-donasi" className={btnOutlineClass}>
                Rincian Laporan
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-[24px] bg-[#EDF4E9] border-2 border-[#C2D8B6] p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#355A3E] mb-1.5">
                  Total Pemasukan
                </p>
                <p className="font-display text-3xl sm:text-[2.1rem] text-[#28422E] tabular-nums">
                  {formatRupiah(totalIncome)}
                </p>
              </div>
              <div className="rounded-[24px] bg-[#FAF9F7] border-2 border-[#EAE8E6] p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5C5C5C] mb-1.5">
                  Total Pengeluaran
                </p>
                <p className="font-display text-3xl sm:text-[2.1rem] text-[#292A29] tabular-nums">
                  {formatRupiah(totalExpenses)}
                </p>
              </div>
              <div className="rounded-[24px] bg-[#EAD6FF]/70 border-2 border-[#D7B6F5] p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5B3D78] mb-1.5">
                  Sisa Saldo Saat Ini
                </p>
                <p className="font-display text-3xl sm:text-[2.1rem] text-[#4C3563] tabular-nums">
                  {formatRupiah(balance)}
                </p>
              </div>
            </div>

            <div className="mt-7">
              <div className="flex items-center justify-between text-xs font-semibold text-[#5C5C5C] mb-2">
                <span>Realisasi penggunaan dana ({expenseRatio}%)</span>
                <span className="text-[#5D8B68]">Tersisa {100 - expenseRatio}%</span>
              </div>
              <div className="h-3.5 w-full rounded-full bg-[#EDF4E9] border border-[#C2D8B6] p-0.5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#5D8B68] to-[#B7D38A] transition-all duration-500"
                  style={{ width: `${expenseRatio}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    ),

    contact: homepage.showContact && (
      <section key="contact" id="kontak" className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-pastel-mixed-panel rounded-[36px] border-2 border-white shadow-[0_14px_40px_-14px_rgba(141,103,177,0.18)] p-6 sm:p-10 lg:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* Left: Fun pastel social pill cards (directly inspired by Ref Image 1 Screen 4!) */}
              <div className="lg:col-span-6 space-y-5">
                <div>
                  <StickerTag tone="white" tilt="right" className="mb-3">
                    Gabung & Sapa Kami
                  </StickerTag>
                  <h2 className="font-display text-3xl sm:text-4xl text-[#292A29] leading-tight">
                    Kenalan lebih dekat & hubungi pengurus PITA
                  </h2>
                  <p className="text-sm sm:text-[15px] text-[#525252] mt-2 leading-relaxed">
                    Pilih kanal komunikasi yang paling nyaman untuk Anda atau keluarga.
                  </p>
                </div>

                <div className="space-y-3">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-pill-sage group flex items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#DCEBD4] to-[#C2D8B6] border-2 border-white px-4 py-3.5 shadow-xs hover:-translate-y-0.5 transition-all"
                  >
                    <span className="flex items-center gap-3.5 min-w-0">
                      <span className="social-pill-icon w-11 h-11 rounded-2xl bg-white text-[#5D8B68] flex items-center justify-center shrink-0 shadow-xs">
                        <MessageCircle className="w-5 h-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="social-pill-title block font-display text-base text-[#1E2A1E]">
                          WhatsApp Admin
                        </span>
                        <span className="social-pill-sub block text-xs text-[#344A34] truncate">
                          {contact.whatsappDisplay}
                        </span>
                      </span>
                    </span>
                    <span className="social-pill-arrow w-9 h-9 rounded-full bg-white text-[#5D8B68] flex items-center justify-center group-hover:translate-x-0.5 transition-transform shrink-0">
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </a>

                  <a
                    href={contact.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-pill-lavender group flex items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#F3E8FF] to-[#E4C0F9] border-2 border-white px-4 py-3.5 shadow-xs hover:-translate-y-0.5 transition-all"
                  >
                    <span className="flex items-center gap-3.5 min-w-0">
                      <span className="social-pill-icon w-11 h-11 rounded-2xl bg-white text-[#8D67B1] flex items-center justify-center shrink-0 shadow-xs">
                        <Instagram className="w-5 h-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="social-pill-title block font-display text-base text-[#362247]">
                          Instagram
                        </span>
                        <span className="social-pill-sub block text-xs text-[#5B3D78] truncate">
                          {contact.instagramHandle}
                        </span>
                      </span>
                    </span>
                    <span className="social-pill-arrow w-9 h-9 rounded-full bg-white text-[#8D67B1] flex items-center justify-center group-hover:translate-x-0.5 transition-transform shrink-0">
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </a>

                  <a
                    href={contact.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-pill-purple group flex items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#FFFFFF] to-[#EAD6FF] border-2 border-white px-4 py-3.5 shadow-xs hover:-translate-y-0.5 transition-all"
                  >
                    <span className="flex items-center gap-3.5 min-w-0">
                      <span className="social-pill-icon w-11 h-11 rounded-2xl bg-white text-[#745097] flex items-center justify-center shrink-0 shadow-xs">
                        <Facebook className="w-5 h-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="social-pill-title block font-display text-base text-[#292A29]">
                          Facebook
                        </span>
                        <span className="social-pill-sub block text-xs text-[#525252] truncate">
                          {contact.facebookName}
                        </span>
                      </span>
                    </span>
                    <span className="social-pill-arrow w-9 h-9 rounded-full bg-white text-[#745097] flex items-center justify-center group-hover:translate-x-0.5 transition-transform shrink-0">
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </a>
                </div>
              </div>

              {/* Right: Live Google Maps Preview & Info */}
              <div className="lg:col-span-6 space-y-4">
                <div className="sticker-card rounded-[28px] overflow-hidden">
                  <div className="relative h-[240px] sm:h-[260px] w-full bg-[#EFEAF5]">
                    <iframe
                      title="Preview Peta Lokasi Rumah Singgah Kanker Etam"
                      src={buildGoogleMapsEmbedUrl(
                        contact.mapsUrl,
                        contact.mapsEmbedQuery || `${contact.address}, ${contact.city}`
                      )}
                      className="w-full h-full border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                    />
                  </div>
                  <div className="px-5 py-4 border-b border-[#EFEAF5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display text-base text-[#292A29] flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-[#8D67B1] shrink-0" />
                        Lokasi Rumah Singgah
                      </p>
                      <p className="text-xs text-[#5C5C5C] mt-0.5 leading-relaxed break-words">
                        {contact.address}, {contact.city}
                      </p>
                    </div>
                    <a
                      href={contact.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#EAD6FF] hover:bg-[#8D67B1] text-[#292A29] hover:text-white text-xs font-bold transition-colors shrink-0"
                    >
                      Buka di Google Maps
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="flex items-start gap-2.5">
                      <span className="p-2 rounded-xl bg-[#EAD6FF]/60 text-[#6F4D91] shrink-0">
                        <UserCheck className="w-4 h-4" />
                      </span>
                      <div>
                        <p className="text-[#737373]">Narahubung</p>
                        <p className="font-semibold text-[#292A29]">{contact.contactPersonName}</p>
                        <p className="text-[#5C5C5C]">{contact.contactPersonRole}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <span className="p-2 rounded-xl bg-[#EDF4E9] text-[#5D8B68] shrink-0">
                        <Clock className="w-4 h-4" />
                      </span>
                      <div>
                        <p className="text-[#737373]">Jam Layanan</p>
                        <p className="font-semibold text-[#292A29]">{contact.operatingHours}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    ),
  };

  return (
    <div>
      {/* Compact Color-Block Hero Banner (~3/4 height so next section peeks above the fold) */}
      <section className="pt-4 pb-5 sm:pt-5 sm:pb-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative bg-pastel-hero rounded-[32px] sm:rounded-[38px] px-6 py-6 sm:px-10 sm:py-8 lg:px-12 lg:py-9 overflow-hidden shadow-[0_18px_44px_-16px_rgba(141,103,177,0.45)] border-2 border-white">
            {/* Playful floating organic circles */}
            <div
              className="pointer-events-none absolute -top-20 -right-16 w-60 h-60 rounded-full bg-[#E4C0F9]/30"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-24 -left-14 w-56 h-56 rounded-full bg-[#B7D38A]/25"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute top-10 right-[44%] w-12 h-12 rounded-full bg-[#EAD6FF]/20 hidden lg:block"
              aria-hidden="true"
            />
            <SparkleStar
              color="#B7D38A"
              size={22}
              className="hidden sm:block absolute top-6 left-[46%]"
            />
            <SparkleStar
              color="#FFFFFF"
              size={18}
              className="hidden sm:block absolute bottom-7 left-[42%]"
            />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
              <div className="lg:col-span-6 space-y-3.5 text-white">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/18 backdrop-blur-xs border border-white/30 text-[11px] sm:text-xs font-bold tracking-wide">
                  <Sparkles className="w-3.5 h-3.5 text-[#B7D38A]" />
                  Rumah Singgah Kanker Etam • Prototipe Digital
                </div>

                <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-[2.85rem] leading-[1.08] tracking-tight text-white drop-shadow-xs">
                  {homepage.heroHeadline}
                </h1>

                <p className="text-sm sm:text-[15.5px] text-white/90 leading-relaxed max-w-xl">
                  {homepage.heroDescription}
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                  <Link
                    to="/ajukan-singgah"
                    className={`${btnLimeClass} force-dark-text px-6 py-2.5 sm:py-3 text-sm sm:text-[15px]`}
                  >
                    {homepage.heroPrimaryCta}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/tentang-kami"
                    className="hero-secondary-btn force-dark-text inline-flex items-center justify-center gap-2 rounded-full bg-white hover:bg-[#F6F0FA] font-bold px-6 py-2.5 sm:py-3 text-sm sm:text-[15px] transition-all hover:-translate-y-0.5 shadow-[0_4px_0_#D7C2EC]"
                  >
                    {homepage.heroSecondaryCta}
                  </Link>
                </div>
              </div>

              {/* Compact sticker-framed photo showcase */}
              <div className="lg:col-span-6 flex justify-center lg:justify-end">
                <div className="relative w-full max-w-[400px]">
                  <div className="relative p-2.5 sm:p-3 rounded-[30px] bg-[#EAD6FF] border-[3px] border-white shadow-[0_12px_28px_-10px_rgba(46,31,61,0.35)] -rotate-1 hover:rotate-0 transition-transform duration-500">
                    <div className="aspect-[16/10] rounded-[22px] overflow-hidden bg-white border-2 border-white">
                      <ImageWithFallback
                        src={homepage.heroImage}
                        alt="Beranda hangat dan ruang duduk Rumah Singgah Kanker Etam"
                        className="w-full h-full object-cover"
                        fallbackLabel="Beranda Rumah Singgah Kanker Etam"
                      />
                    </div>
                  </div>
                  <ScallopStickerBadge
                    label="Ruang Hangat!"
                    className="force-dark-text absolute -bottom-2.5 -right-2 sm:right-2 px-3.5 py-1.5 text-[11px]"
                  />
                  <div className="hidden sm:flex items-center gap-1.5 absolute -top-3 -left-3 px-3 py-1.5 rounded-full bg-white border-2 border-[#C2D8B6] shadow-md -rotate-6">
                    <span className="w-2 h-2 rounded-full bg-[#5D8B68]" />
                    <span className="force-dark-text text-[11px] font-bold">Selalu Menyambut</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Admin-ordered sections */}
      {homepage.sectionOrder.map((key) => sectionRenderers[key] ?? null)}
    </div>
  );
};
