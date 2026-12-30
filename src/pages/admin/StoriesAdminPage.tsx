import React, { useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Star,
  ShieldCheck,
  HeartHandshake,
  Upload,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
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
import { generateId, slugify } from '../../utils/format';
import { SurvivorStory } from '../../types';

export const StoriesAdminPage: React.FC = () => {
  const { db, saveStory, deleteStory, toggleStoryFeatured, toggleStoryPublished } = useData();
  const { showToast } = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SurvivorStory | null>(null);

  const [form, setForm] = useState<SurvivorStory>({
    id: '',
    slug: '',
    displayName: '',
    subtitle: 'Kisah Keluarga Pendamping',
    excerpt: '',
    fullStory: '',
    photo: '/images/news-activity.jpg',
    publishedAt: new Date().toISOString().slice(0, 10),
    consentApproved: false,
    published: false,
    featured: false,
  });

  const openNew = () => {
    setForm({
      id: '',
      slug: '',
      displayName: '',
      subtitle: 'Kisah Keluarga Pendamping',
      excerpt: '',
      fullStory: '',
      photo: '/images/news-activity.jpg',
      publishedAt: new Date().toISOString().slice(0, 10),
      consentApproved: false,
      published: false,
      featured: false,
    });
    setFormOpen(true);
  };

  const openEdit = (story: SurvivorStory) => {
    setForm({ ...story });
    setFormOpen(true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      showToast('Ukuran foto disarankan di bawah 1 MB', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, photo: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.displayName.trim() || !form.excerpt.trim()) {
      showToast('Nama tampilan dan kutipan singkat wajib diisi', 'error');
      return;
    }
    if (form.published && !form.consentApproved) {
      showToast(
        'Persetujuan privasi wajib dicentang',
        'error',
        'Kisah tidak dapat dipublikasikan tanpa persetujuan pasien atau keluarga.'
      );
      return;
    }
    const saved: SurvivorStory = {
      ...form,
      id: form.id || generateId('story'),
      slug: form.slug || `${slugify(form.displayName)}-${Date.now().toString().slice(-4)}`,
    };
    saveStory(saved);
    showToast(form.id ? 'Kisah diperbarui' : 'Kisah ditambahkan', 'success');
    setFormOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-[#EAE8E6] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl text-[#292A29]">Manajemen Kisah Survivor</h2>
          <p className="text-xs text-[#737373]">
            Hanya kisah dengan <strong>Persetujuan Publikasi</strong> aktif yang dapat tampil di website publik.
          </p>
        </div>
        <button type="button" onClick={openNew} className={btnPrimaryClass}>
          <Plus className="w-4 h-4" />
          Tambah Kisah
        </button>
      </div>

      {db.stories.length === 0 ? (
        <EmptyState
          icon={<HeartHandshake className="w-6 h-6" />}
          title="Belum ada kisah"
          description="Tambahkan kisah inspiratif penyintas atau keluarga yang telah disetujui publik."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {db.stories.map((story) => (
            <article
              key={story.id}
              className="bg-white rounded-2xl border border-[#EAE8E6] overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[4/3] bg-[#F3F1ED]">
                <ImageWithFallback
                  src={story.photo}
                  alt={story.displayName}
                  className="w-full h-full object-cover object-top"
                  fallbackLabel={story.displayName}
                />
                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                  <StatusBadge
                    label={story.published && story.consentApproved ? 'Publik' : 'Draf Privat'}
                    tone={story.published && story.consentApproved ? 'sage' : 'neutral'}
                  />
                  {story.consentApproved && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 text-[#355A3E] text-[11px] font-medium">
                      <ShieldCheck className="w-3 h-3" /> Izin
                    </span>
                  )}
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <p className="text-sm font-semibold text-[#292A29]">{story.displayName}</p>
                <p className="text-xs text-[#737373] mb-2">{story.subtitle}</p>
                <p className="text-xs text-[#525252] italic leading-relaxed line-clamp-3 flex-1 mb-4">
                  {story.excerpt}
                </p>
                <div className="flex items-center justify-between pt-3 border-t border-[#F0EDE8]">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        toggleStoryFeatured(story.id);
                        showToast(
                          story.featured ? 'Dilepas dari Beranda' : 'Disematkan ke Beranda',
                          'info'
                        );
                      }}
                      className={`p-1.5 rounded-lg cursor-pointer ${
                        story.featured
                          ? 'bg-[#EAD6FF]/60 text-[#745097]'
                          : 'text-[#737373] hover:bg-[#FAF9F7]'
                      }`}
                      title="Sematkan ke Beranda"
                    >
                      <Star className={`w-4 h-4 ${story.featured ? 'fill-[#8D67B1]' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!story.consentApproved) {
                          showToast('Harap centang izin publikasi terlebih dahulu', 'error');
                          return;
                        }
                        toggleStoryPublished(story.id);
                        showToast(story.published ? 'Kisah disembunyikan' : 'Kisah dipublikasikan', 'info');
                      }}
                      className="text-xs font-medium px-2.5 py-1 rounded-lg bg-[#FAF9F7] border border-[#EAE8E6] hover:border-[#5D8B68] cursor-pointer"
                    >
                      {story.published ? 'Sembunyikan' : 'Publikasikan'}
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(story)}
                      className="p-1.5 rounded-lg text-[#5C5C5C] hover:text-[#8D67B1] hover:bg-[#EAD6FF]/40"
                      title="Edit"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(story)}
                      className="p-1.5 rounded-lg text-[#737373] hover:text-rose-600 hover:bg-rose-50"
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

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={form.id ? 'Edit Kisah Survivor' : 'Tambah Kisah Survivor'}
        size="xl"
        footer={
          <>
            <button type="button" onClick={() => setFormOpen(false)} className={btnOutlineClass}>
              Batal
            </button>
            <button type="submit" form="story-form" className={btnPrimaryClass}>
              Simpan Kisah
            </button>
          </>
        }
      >
        <form id="story-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel required>Nama Tampilan / Inisial</FieldLabel>
              <input
                className={inputClass}
                value={form.displayName}
                onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                placeholder="Contoh: Ibu M."
                required
              />
            </div>
            <div>
              <FieldLabel>Keterangan Singkat</FieldLabel>
              <input
                className={inputClass}
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              />
            </div>
          </div>

          <div>
            <FieldLabel required>Kutipan / Ringkasan Singkat</FieldLabel>
            <textarea
              rows={2}
              className={inputClass}
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              required
            />
          </div>

          <div>
            <FieldLabel>Cerita Lengkap</FieldLabel>
            <textarea
              rows={5}
              className={inputClass}
              value={form.fullStory}
              onChange={(e) => setForm({ ...form, fullStory: e.target.value })}
            />
          </div>

          <div>
            <FieldLabel>URL / Unggah Foto</FieldLabel>
            <div className="flex gap-2">
              <input
                className={inputClass}
                value={form.photo}
                onChange={(e) => setForm({ ...form, photo: e.target.value })}
              />
              <label className="inline-flex items-center gap-1.5 px-3 rounded-xl border border-[#DDDAD4] bg-[#FAF9F7] text-xs font-medium cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" />
                Unggah
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
              </label>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F6F0FA] border border-[#E4D5F0] p-4 space-y-2.5">
            <label className="flex items-start gap-2.5 text-sm text-[#292A29] cursor-pointer">
              <input
                type="checkbox"
                checked={form.consentApproved}
                onChange={(e) =>
                  setForm({
                    ...form,
                    consentApproved: e.target.checked,
                    published: e.target.checked ? form.published : false,
                  })
                }
                className="w-4 h-4 mt-0.5 accent-[#5D8B68]"
              />
              <span>
                <strong>Persetujuan Privasi:</strong> Saya menyatakan bahwa cerita dan foto ini
                telah mendapat izin tertulis untuk ditampilkan kepada publik.
              </span>
            </label>
            <div className="flex flex-wrap gap-6 pl-6">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!form.consentApproved}
                  checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                  className="w-4 h-4 accent-[#5D8B68]"
                />
                Publikasikan ke Website
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="w-4 h-4 accent-[#8D67B1]"
                />
                Sematkan di Beranda
              </label>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Kisah?"
        description={`Kisah "${deleteTarget?.displayName}" akan dihapus permanen.`}
        confirmLabel="Hapus Kisah"
        onConfirm={() => {
          if (deleteTarget) deleteStory(deleteTarget.id);
          showToast('Kisah dihapus', 'info');
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
