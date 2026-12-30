import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, Search, Newspaper, User } from 'lucide-react';
import { useData } from '../../context/DataContext';
import {
  EmptyState,
  ImageWithFallback,
  StatusBadge,
  btnOutlineClass,
  inputClass,
} from '../../components/common/UI';
import { formatDateId } from '../../utils/format';
import { StickerTag, WavyLine } from '../../components/common/PlayfulAccents';
import { NewsCategory } from '../../types';

const CATEGORIES: Array<'Semua' | NewsCategory> = [
  'Semua',
  'Kegiatan',
  'Pengumuman',
  'Donasi',
  'Dokumentasi',
];

export const NewsListPage: React.FC = () => {
  const { publicNews } = useData();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'Semua' | NewsCategory>('Semua');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publicNews.filter((item) => {
      const matchCat = category === 'Semua' || item.category === category;
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.excerpt.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [publicNews, search, category]);

  return (
    <div>
      <section className="py-10 lg:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-pastel-mixed-panel rounded-[36px] border-2 border-white shadow-[0_14px_36px_-14px_rgba(141,103,177,0.18)] p-7 sm:p-10">
            <StickerTag tone="lime" tilt="right" className="mb-3">
              Berita & Pengumuman
            </StickerTag>
            <h1 className="font-display text-4xl sm:text-5xl text-[#292A29] leading-tight max-w-2xl">
              Informasi, kegiatan, dan kabar terbaru PITA
            </h1>
            <WavyLine color="#8D67B1" className="mt-3" />
            <p className="text-base text-[#525252] mt-3 max-w-2xl leading-relaxed">
              Seluruh artikel dan pengumuman dikelola secara langsung oleh pengurus melalui Dashboard Admin.
            </p>

            {/* Search & Category filter */}
            <div className="mt-7 flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-4 py-2 rounded-full text-sm font-bold border-2 transition-all cursor-pointer ${
                      category === cat
                        ? 'bg-[#8D67B1] border-[#8D67B1] text-white shadow-xs'
                        : 'bg-white border-white text-[#5C5C5C] hover:border-[#8D67B1] hover:text-[#8D67B1]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative w-full lg:w-80">
                <Search className="w-4 h-4 text-[#8D67B1] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari berita atau pengumuman..."
                  className={`${inputClass} pl-10 rounded-full bg-white`}
                  aria-label="Cari berita"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 bg-[#FAF9F7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filtered.length === 0 ? (
            <EmptyState
              icon={<Newspaper className="w-6 h-6" />}
              title="Berita belum ditemukan"
              description="Coba ubah kata kunci pencarian atau pilih kategori lain untuk melihat pengumuman yang tersedia."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setCategory('Semua');
                  }}
                  className={btnOutlineClass}
                >
                  Tampilkan Semua Berita
                </button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((item) => (
                <article
                  key={item.id}
                  className="bg-white rounded-2xl border border-[#EAE8E6] overflow-hidden flex flex-col group"
                >
                  <Link
                    to={`/berita/${item.slug}`}
                    className="block aspect-[16/10] bg-[#F3F1ED] overflow-hidden"
                  >
                    <ImageWithFallback
                      src={item.coverImage}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      fallbackLabel={item.category}
                    />
                  </Link>
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <StatusBadge label={item.category} tone="purple" />
                      <span className="text-xs text-[#737373] inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDateId(item.publishedAt)}
                      </span>
                    </div>
                    <Link to={`/berita/${item.slug}`}>
                      <h2 className="font-serif text-xl sm:text-2xl text-[#292A29] group-hover:text-[#8D67B1] transition-colors leading-snug mb-2">
                        {item.title}
                      </h2>
                    </Link>
                    <p className="text-sm text-[#5C5C5C] leading-relaxed mb-5 flex-1">
                      {item.excerpt}
                    </p>
                    <Link
                      to={`/berita/${item.slug}`}
                      className="editorial-link text-sm font-semibold text-[#8D67B1] self-start"
                    >
                      Baca selengkapnya
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export const NewsDetailPage: React.FC = () => {
  const { slug } = useParams();
  const { publicNews } = useData();
  const item = publicNews.find((n) => n.slug === slug);

  if (!item) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20">
        <EmptyState
          icon={<Newspaper className="w-6 h-6" />}
          title="Artikel tidak ditemukan"
          description="Berita yang Anda cari mungkin telah diarsipkan atau belum dipublikasikan."
          action={
            <Link to="/berita" className={btnOutlineClass}>
              <ArrowLeft className="w-4 h-4" />
              Kembali ke Daftar Berita
            </Link>
          }
        />
      </div>
    );
  }

  const related = publicNews.filter((n) => n.id !== item.id).slice(0, 2);

  return (
    <article className="bg-[#FAF9F7] py-12 lg:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/berita"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#5C5C5C] hover:text-[#8D67B1] mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Berita & Pengumuman
        </Link>

        <div className="space-y-4 mb-8">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge label={item.category} tone="purple" />
            <span className="text-sm text-[#737373] inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              {formatDateId(item.publishedAt)}
            </span>
            <span className="text-sm text-[#737373] inline-flex items-center gap-1.5">
              <User className="w-4 h-4" />
              {item.author}
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#292A29] leading-tight">
            {item.title}
          </h1>
          <p className="text-lg text-[#525252] leading-relaxed">{item.excerpt}</p>
        </div>

        <div className="aspect-[16/10] rounded-3xl overflow-hidden bg-white border border-[#EAE8E6] mb-10">
          <ImageWithFallback
            src={item.coverImage}
            alt={item.title}
            className="w-full h-full object-cover"
            fallbackLabel={item.category}
          />
        </div>

        <div className="bg-white rounded-3xl border border-[#EAE8E6] p-7 sm:p-10 space-y-5">
          {item.content.split('\n\n').map((para, i) => (
            <p key={i} className="text-[16.5px] text-[#3A3A3A] leading-[1.85]">
              {para}
            </p>
          ))}
        </div>

        {related.length > 0 && (
          <div className="mt-16 pt-10 border-t border-[#E4E1DC]">
            <h2 className="font-serif text-2xl text-[#292A29] mb-6">Berita Lainnya</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {related.map((r) => (
                <Link
                  key={r.id}
                  to={`/berita/${r.slug}`}
                  className="bg-white rounded-2xl border border-[#EAE8E6] p-5 hover:border-[#8D67B1] transition-colors group"
                >
                  <p className="text-xs font-medium text-[#5D8B68] mb-1">
                    {r.category} • {formatDateId(r.publishedAt)}
                  </p>
                  <h3 className="font-serif text-xl text-[#292A29] group-hover:text-[#8D67B1] transition-colors leading-snug">
                    {r.title}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
};
