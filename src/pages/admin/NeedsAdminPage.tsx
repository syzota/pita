import React, { useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Star,
  CheckCircle2,
  PackageOpen,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  ConfirmDialog,
  EmptyState,
  FieldLabel,
  Modal,
  StatusBadge,
  btnOutlineClass,
  btnPrimaryClass,
  getPriorityTone,
  inputClass,
} from '../../components/common/UI';
import { generateId } from '../../utils/format';
import { NeedPriority, UrgentNeed } from '../../types';

export const NeedsAdminPage: React.FC = () => {
  const { db, saveNeed, deleteNeed, toggleNeedFeatured, toggleNeedFulfilled } = useData();
  const { showToast } = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<UrgentNeed | null>(null);

  const [form, setForm] = useState<UrgentNeed>({
    id: '',
    name: '',
    description: '',
    unitInfo: '',
    priority: 'Prioritas',
    fulfilled: false,
    published: true,
    featured: false,
    updatedAt: new Date().toISOString().slice(0, 10),
  });

  const openNew = () => {
    setForm({
      id: '',
      name: '',
      description: '',
      unitInfo: '',
      priority: 'Prioritas',
      fulfilled: false,
      published: true,
      featured: true,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    setFormOpen(true);
  };

  const openEdit = (item: UrgentNeed) => {
    setForm({ ...item });
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast('Nama kebutuhan wajib diisi', 'error');
      return;
    }
    saveNeed({
      ...form,
      id: form.id || generateId('need'),
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    showToast(form.id ? 'Kebutuhan diperbarui' : 'Kebutuhan ditambahkan', 'success');
    setFormOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="sticker-card rounded-[26px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl text-[#292A29]">Kebutuhan Mendesak</h2>
          <p className="text-xs text-[#737373]">
            Item aktif tampil di notifikasi atas website dan bagian Kebutuhan Mendesak tanpa gambar.
          </p>
        </div>
        <button type="button" onClick={openNew} className={btnPrimaryClass}>
          <Plus className="w-4 h-4" />
          Tambah Kebutuhan
        </button>
      </div>

      {db.needs.length === 0 ? (
        <EmptyState
          icon={<PackageOpen className="w-6 h-6" />}
          title="Belum ada daftar kebutuhan"
          description="Tambahkan item kebutuhan harian seperti beras, minyak goreng, atau perlengkapan kebersihan."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {db.needs.map((need) => (
            <article
              key={need.id}
              className={`sticker-card rounded-[26px] overflow-hidden flex flex-col ${
                need.fulfilled ? 'opacity-75' : ''
              }`}
            >
              <div
                className={`h-2 w-full ${
                  need.priority === 'Mendesak'
                    ? 'urgent-bar-shimmer'
                    : need.priority === 'Prioritas'
                    ? 'priority-bar-shimmer'
                    : 'bg-[#C2D8B6]'
                }`}
              />
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex flex-wrap items-center gap-1.5 mb-3">
                  <StatusBadge label={need.priority} tone={getPriorityTone(need.priority)} />
                  {need.fulfilled && <StatusBadge label="Terpenuhi" tone="sage" />}
                  {!need.published && <StatusBadge label="Draf" tone="neutral" />}
                </div>
                <h3 className="font-display text-xl text-[#292A29] mb-1">{need.name}</h3>
                <p className="text-xs text-[#5D8B68] font-bold mb-2">{need.unitInfo}</p>
                <p className="text-xs text-[#5C5C5C] leading-relaxed flex-1 mb-4">
                  {need.description}
                </p>
                <div className="flex items-center justify-between pt-3 border-t border-[#EFEAF5]">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        toggleNeedFeatured(need.id);
                        showToast(
                          need.featured ? 'Dilepas dari Beranda' : 'Disematkan ke Beranda',
                          'info'
                        );
                      }}
                      className={`p-1.5 rounded-lg cursor-pointer ${
                        need.featured ? 'bg-[#EAD6FF]/60 text-[#745097]' : 'text-[#737373]'
                      }`}
                      title="Sematkan ke Beranda"
                    >
                      <Star className={`w-4 h-4 ${need.featured ? 'fill-[#8D67B1]' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        toggleNeedFulfilled(need.id);
                        showToast(
                          need.fulfilled ? 'Ditandai belum terpenuhi' : 'Ditandai sudah terpenuhi',
                          'success'
                        );
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#EDF4E9] text-[#28422E] text-xs font-bold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {need.fulfilled ? 'Buka Lagi' : 'Terpenuhi'}
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(need)}
                      className="p-1.5 rounded-lg text-[#5C5C5C] hover:text-[#8D67B1]"
                      title="Edit"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(need)}
                      className="p-1.5 rounded-lg text-[#737373] hover:text-rose-600"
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
        title={form.id ? 'Edit Kebutuhan' : 'Tambah Kebutuhan Baru'}
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setFormOpen(false)} className={btnOutlineClass}>
              Batal
            </button>
            <button type="submit" form="need-form" className={btnPrimaryClass}>
              Simpan
            </button>
          </>
        }
      >
        <form id="need-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel required>Nama Kebutuhan</FieldLabel>
              <input
                className={inputClass}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Contoh: Beras Medium"
                required
              />
            </div>
            <div>
              <FieldLabel>Tingkat Prioritas</FieldLabel>
              <select
                className={inputClass}
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value as NeedPriority })}
              >
                <option value="Mendesak">Mendesak</option>
                <option value="Prioritas">Prioritas</option>
                <option value="Normal">Normal</option>
              </select>
            </div>
          </div>

          <div>
            <FieldLabel>Keterangan Target / Jumlah</FieldLabel>
            <input
              className={inputClass}
              value={form.unitInfo}
              onChange={(e) => setForm({ ...form, unitInfo: e.target.value })}
              placeholder="Contoh: Target: 50 kg / bulan"
            />
          </div>

          <div>
            <FieldLabel>Deskripsi Singkat</FieldLabel>
            <textarea
              rows={2}
              className={inputClass}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
                className="w-4 h-4 accent-[#5D8B68]"
              />
              Publikasikan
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
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.fulfilled}
                onChange={(e) => setForm({ ...form, fulfilled: e.target.checked })}
                className="w-4 h-4 accent-[#5D8B68]"
              />
              Sudah Terpenuhi
            </label>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Item Kebutuhan?"
        description={`"${deleteTarget?.name}" akan dihapus dari daftar kebutuhan.`}
        confirmLabel="Hapus"
        onConfirm={() => {
          if (deleteTarget) deleteNeed(deleteTarget.id);
          showToast('Item kebutuhan dihapus', 'info');
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
