import React, { useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Star,
  Eye,
  Newspaper,
  Upload,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  ConfirmDialog,
  EmptyState,
  FieldLabel,
  ImageWithFallback,
  Modal,
  StatusBadge,
  btnOutlineClass,
  btnPrimaryClass,
  inputClass,
} from '../../components/common/UI';
import { formatDateId, generateId, slugify } from '../../utils/format';
import { NewsCategory, NewsItem } from '../../types';

const CATEGORIES: NewsCategory[] = [
  'Kegiatan',
  'Pengumuman',
  'Donasi',
  'Dokumentasi',
];

export const NewsAdminPage: React.FC = () => {
  const { db, saveNews, deleteNews, toggleNewsFeatured } = useData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [previewItem, setPreviewItem] = useState<NewsItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<NewsItem | null>(null);

  const [form, setForm] = useState<NewsItem>({
    id: '',
    slug: '',
    title: '',
    category: 'Kegiatan',
    excerpt: '',
    content: '',
    coverImage: '/images/news-activity.jpg',
    publishedAt: new Date().toISOString().slice(0, 10),
    author: currentUser?.name || 'Admin PITA',
    status: 'Dipublikasikan',
    featured: false,
  });

  const openNew = () => {
    setForm({
      id: '',
      slug: '',
      title: '',
      category: 'Kegiatan',
      excerpt: '',
      content: '',
      coverImage: '/images/news-activity.jpg',
      publishedAt: new Date().toISOString().slice(0, 10),
      author: currentUser?.name || 'Admin PITA',
      status: 'Dipublikasikan',
      featured: false,
    });
    setFormOpen(true);
  };

  const openEdit = (item: NewsItem) => {
    setForm({ ...item });
    setFormOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      showToast('Ukuran gambar disarankan di bawah 1 MB untuk prototipe', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, coverImage: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.excerpt.trim()) {
      showToast('Judul dan ringkasan wajib diisi', 'error');
      return;
    }
    const item: NewsItem = {
      ...form,
      id: form.id || generateId('news'),
      slug: form.slug || `${slugify(form.title)}-${Date.now().toString().slice(-4)}`,
    };
    saveNews(item);
    showToast(form.id ? 'Berita diperbarui' : 'Berita ditambahkan', 'success');
    setFormOpen(false);
  };

  const sorted = [...db.news].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-[#EAE8E6] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl text-[#292A29]">
            Berita & Dokumentasi
          </h2>
          <p className="text-xs text-[#737373]">
            Pilih kategori <strong>Dokumentasi</strong>, <strong>Kegiatan</strong>, <strong>Pengumuman</strong>, atau <strong>Donasi</strong> di dropdown saat menambah berita.
          </p>
        </div>
        <button type="button" onClick={openNew} className={btnPrimaryClass}>
          <Plus className="w-4 h-4" />
          Tambah Berita
        </button>
      </div>

      {sorted.length === 0 ? (
        <EmptyState
          icon={<Newspaper className="w-6 h-6" />}
          title="Belum ada berita"
          description="Mulai tambahkan artikel kegiatan atau pengumuman resmi rumah singgah."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {sorted.map((item) => (
            <article
              key={item.id}
              className="bg-white rounded-2xl border border-[#EAE8E6] overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-[#F3F1ED]">
                <ImageWithFallback
                  src={item.coverImage}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  fallbackLabel={item.category}
                />
                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                  <StatusBadge label={item.category} tone="purple" />
                  <StatusBadge
                    label={item.status}
                    tone={item.status === 'Dipublikasikan' ? 'sage' : 'neutral'}
                  />
                </div>
                {item.featured && (
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#242824]/85 text-[#B7D38A] text-[11px] font-medium inline-flex items-center gap-1">
                    <Star className="w-3 h-3 fill-[#B7D38A]" />
                    Beranda
                  </span>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <p className="text-xs text-[#737373] mb-1">
                  {formatDateId(item.publishedAt)} • {item.author}
                </p>
                <h3 className="font-serif text-xl text-[#292A29] leading-snug mb-2 line-clamp-2">
                  {item.title}
                </h3>
                <p className="text-xs text-[#5C5C5C] leading-relaxed line-clamp-3 flex-1 mb-4">
                  {item.excerpt}
                </p>
                <div className="flex items-center justify-between pt-3 border-t border-[#F0EDE8]">
                  <button
                    type="button"
                    onClick={() => {
                      toggleNewsFeatured(item.id);
                      showToast(
                        item.featured
                          ? 'Dihapus dari sorotan Beranda'
                          : 'Disematkan ke Beranda',
                        'info'
                      );
                    }}
                    className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                      item.featured
                        ? 'bg-[#EAD6FF]/55 text-[#5B3D78]'
                        : 'text-[#5C5C5C] hover:bg-[#FAF9F7]'
                    }`}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${item.featured ? 'fill-[#8D67B1] text-[#8D67B1]' : ''}`}
                    />
                    {item.featured ? 'Disematkan' : 'Sematkan'}
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="p-2 rounded-lg text-[#5C5C5C] hover:bg-[#FAF9F7]"
                      title="Pratinjau"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="p-2 rounded-lg text-[#5C5C5C] hover:text-[#8D67B1] hover:bg-[#EAD6FF]/40"
                      title="Edit"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="p-2 rounded-lg text-[#737373] hover:text-rose-600 hover:bg-rose-50"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={form.id ? 'Edit Berita' : 'Tambah Berita Baru'}
        size="xl"
        footer={
          <>
            <button type="button" onClick={() => setPreviewItem(form)} className={btnOutlineClass}>
              <Eye className="w-4 h-4" />
              Pratinjau Artikel
            </button>
            <button type="submit" form="news-form" className={btnPrimaryClass}>
              Simpan Berita
            </button>
          </>
        }
      >
        <form id="news-form" onSubmit={handleSave} className="space-y-4">
          <div>
            <FieldLabel required>Judul Berita / Pengumuman</FieldLabel>
            <input
              className={inputClass}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <FieldLabel>Kategori</FieldLabel>
              <select
                className={inputClass}
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as NewsCategory })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <FieldLabel>Tanggal Publikasi</FieldLabel>
              <input
                type="date"
                className={inputClass}
                value={form.publishedAt}
                onChange={(e) => setForm({ ...form, publishedAt: e.target.value })}
              />
            </div>
            <div>
              <FieldLabel>Status Publikasi</FieldLabel>
              <select
                className={inputClass}
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as 'Dipublikasikan' | 'Draf',
                  })
                }
              >
                <option value="Dipublikasikan">Dipublikasikan</option>
                <option value="Draf">Draf (Privat)</option>
              </select>
            </div>
          </div>

          <div>
            <FieldLabel required>Ringkasan Singkat</FieldLabel>
            <textarea
              rows={2}
              className={inputClass}
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              required
            />
          </div>

          <div>
            <FieldLabel>Isi Lengkap Artikel</FieldLabel>
            <textarea
              rows={6}
              className={inputClass}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="Pisahkan paragraf dengan satu baris kosong."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <FieldLabel>URL / Unggah Gambar Sampul</FieldLabel>
              <div className="flex gap-2">
                <input
                  className={inputClass}
                  value={form.coverImage}
                  onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                  placeholder="/images/news-activity.jpg"
                />
                <label className="inline-flex items-center gap-1.5 px-3 rounded-xl border border-[#DDDAD4] bg-[#FAF9F7] text-xs font-medium cursor-pointer shrink-0 hover:bg-[#F0EDE8]">
                  <Upload className="w-3.5 h-3.5" />
                  Unggah
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="sr-only" />
                </label>
              </div>
            </div>
            <label className="flex items-center gap-2.5 pt-5 text-sm text-[#292A29] cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="w-4 h-4 rounded accent-[#8D67B1]"
              />
              Sematkan di Beranda (Featured)
            </label>
          </div>
        </form>
      </Modal>

      {/* Live Preview Modal */}
      <Modal
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title="Pratinjau Artikel"
        subtitle="Tampilan kurang lebih sebagaimana dilihat pengunjung publik."
        size="xl"
      >
        {previewItem && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <StatusBadge label={previewItem.category} tone="purple" />
              <span className="text-xs text-[#737373]">
                {formatDateId(previewItem.publishedAt)}
              </span>
            </div>
            <h2 className="font-serif text-3xl text-[#292A29] leading-tight">
              {previewItem.title || '(Belum ada judul)'}
            </h2>
            <p className="text-base text-[#525252]">{previewItem.excerpt}</p>
            <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-[#F3F1ED]">
              <ImageWithFallback
                src={previewItem.coverImage}
                alt={previewItem.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-3 pt-2">
              {(previewItem.content || '').split('\n\n').map((p, i) => (
                <p key={i} className="text-sm text-[#3E3E3E] leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Berita?"
        description={`Artikel "${deleteTarget?.title}" akan dihapus secara permanen dari prototipe.`}
        confirmLabel="Hapus Berita"
        onConfirm={() => {
          if (deleteTarget) deleteNews(deleteTarget.id);
          showToast('Berita dihapus', 'info');
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
