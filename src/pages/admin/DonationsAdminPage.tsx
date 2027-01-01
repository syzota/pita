import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  Lock,
  Eye,
  Upload,
  Image as ImageIcon,
  X,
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
  inputClass,
} from '../../components/common/UI';
import { calculateFinancialSummary, formatDateId, formatRupiah, generateId } from '../../utils/format';
import { DonationTransaction, TransactionType } from '../../types';

const INCOME_CATEGORIES = ['Donasi Umum', 'Donasi Rutin', 'Donasi Komunitas', 'Program Khusus'];
const EXPENSE_CATEGORIES = [
  'Bahan Pangan',
  'Utilitas & Listrik',
  'Kebersihan & Kamar',
  'Pemeliharaan',
  'Operasional Lainnya',
];

export const DonationsAdminPage: React.FC = () => {
  const { db, saveDonation, deleteDonation } = useData();
  const { showToast } = useToast();

  const [typeFilter, setTypeFilter] = useState<'Semua' | TransactionType>('Semua');
  const [dateFilter, setDateFilter] = useState('');
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState<DonationTransaction | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DonationTransaction | null>(null);

  const [form, setForm] = useState<DonationTransaction>({
    id: '',
    date: new Date().toISOString().slice(0, 10),
    type: 'Pemasukan',
    category: 'Donasi Umum',
    description: '',
    amount: 0,
    donorName: '',
    proofNote: '',
    proofImage: '',
    proofFileName: '',
    approvedForPublic: true,
    createdAt: '',
  });

  const summary = useMemo(() => calculateFinancialSummary(db.donations, false), [db.donations]);

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    db.donations.forEach((d) => {
      if (d.date && d.date.length >= 7) set.add(d.date.slice(0, 7));
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [db.donations]);

  const formatMonthOption = (ym: string) => {
    const [year, month] = ym.split('-');
    const date = new Date(Number(year), Number(month) - 1, 1);
    return new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(date);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...db.donations]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((tx) => {
        const matchType = typeFilter === 'Semua' || tx.type === typeFilter;
        const matchDate = !dateFilter || tx.date.startsWith(dateFilter);
        const matchQ =
          !q ||
          tx.description.toLowerCase().includes(q) ||
          tx.category.toLowerCase().includes(q) ||
          (tx.donorName || '').toLowerCase().includes(q);
        return matchType && matchDate && matchQ;
      });
  }, [db.donations, typeFilter, dateFilter, search]);

  const openNew = (defaultType: TransactionType) => {
    setForm({
      id: '',
      date: new Date().toISOString().slice(0, 10),
      type: defaultType,
      category: defaultType === 'Pemasukan' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0],
      description: '',
      amount: 0,
      donorName: '',
      proofNote: '',
      proofImage: '',
      proofFileName: '',
      approvedForPublic: true,
      createdAt: new Date().toISOString(),
    });
    setFormOpen(true);
  };

  const openEdit = (tx: DonationTransaction) => {
    setForm({
      ...tx,
      proofNote: tx.proofNote || '',
      proofImage: tx.proofImage || '',
      proofFileName: tx.proofFileName || '',
    });
    setFormOpen(true);
  };

  const handleProofImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Format referensi bukti harus berupa foto/gambar (JPG, PNG, WEBP)', 'error');
      e.target.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('Ukuran foto nota maksimal 2 MB', 'error');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({
          ...prev,
          proofImage: reader.result as string,
          proofFileName: file.name,
        }));
        showToast('Foto nota berhasil dilampirkan', 'success');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.description.trim() || !form.amount || form.amount <= 0) {
      showToast('Keterangan dan nominal lebih dari 0 wajib diisi', 'error');
      return;
    }
    const saved: DonationTransaction = {
      ...form,
      id: form.id || generateId('don'),
      createdAt: form.createdAt || new Date().toISOString(),
      amount: Number(form.amount),
    };
    saveDonation(saved);
    showToast(
      form.id ? 'Transaksi diperbarui' : 'Transaksi dicatat',
      'success',
      'Halaman Transparansi Donasi publik otomatis diperbarui.'
    );
    setFormOpen(false);
  };

  const categories = form.type === 'Pemasukan' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <div className="space-y-6">
      {/* Live Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#EDF4E9] rounded-[24px] border-2 border-[#C2D8B6] p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#355A3E]">
              Total Pemasukan
            </p>
            <ArrowDownLeft className="w-4 h-4 text-[#5D8B68]" />
          </div>
          <p className="font-display text-3xl text-[#28422E] tabular-nums">
            {formatRupiah(summary.totalIncome)}
          </p>
        </div>

        <div className="bg-rose-50/90 rounded-[24px] border-2 border-rose-200 p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
              Total Pengeluaran
            </p>
            <ArrowUpRight className="w-4 h-4 text-rose-600" />
          </div>
          <p className="font-display text-3xl text-rose-900 tabular-nums">
            {formatRupiah(summary.totalExpenses)}
          </p>
        </div>

        <div className="bg-[#EAD6FF]/80 rounded-[24px] border-2 border-[#D7B6F5] p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#5B3D78]">
              Sisa Saldo Otomatis
            </p>
            <Wallet className="w-4 h-4 text-[#8D67B1]" />
          </div>
          <p className="font-display text-3xl text-[#4C3563] tabular-nums">
            {formatRupiah(summary.balance)}
          </p>
        </div>
      </div>

      {/* Filters & Add buttons */}
      <div className="sticker-card rounded-[26px] p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {(['Semua', 'Pemasukan', 'Pengeluaran'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold border cursor-pointer ${
                  typeFilter === t
                    ? 'bg-[#8D67B1] border-[#8D67B1] text-white'
                    : 'bg-[#FAF7FD] border-[#EFEAF5] text-[#525252]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => openNew('Pemasukan')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#5D8B68] hover:bg-[#486E51] text-white text-xs font-bold px-4 py-2.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Catat Pemasukan
            </button>
            <button type="button" onClick={() => openNew('Pengeluaran')} className={btnPrimaryClass}>
              <Plus className="w-4 h-4" />
              Catat Pengeluaran
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari keterangan transaksi..."
              className={`${inputClass} pl-9 py-2 text-xs rounded-full`}
            />
          </div>
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className={`${inputClass} sm:w-52 py-2 text-xs rounded-full`}
            aria-label="Filter bulan"
          >
            <option value="">Semua Bulan</option>
            {availableMonths.map((ym) => (
              <option key={ym} value={ym}>
                {formatMonthOption(ym)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Simplified Preview Table (Tanggal, Uraian/Keterangan, Nominal + Lihat Detail) */}
      <div className="sticker-card rounded-[28px] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={<Wallet className="w-6 h-6" />}
              title="Belum ada transaksi yang sesuai"
              description="Tambahkan catatan pemasukan atau pengeluaran untuk memperbarui laporan."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF7FD] border-b border-[#EFEAF5] text-[11px] font-bold uppercase tracking-wider text-[#737373]">
                  <th className="py-3 px-5">Tanggal</th>
                  <th className="py-3 px-5">Uraian</th>
                  <th className="py-3 px-5 text-right">Nominal</th>
                  <th className="py-3 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAF5] text-sm">
                {filtered.map((tx) => {
                  const isIncome = tx.type === 'Pemasukan';
                  return (
                    <tr
                      key={tx.id}
                      className={`transition-colors ${
                        isIncome
                          ? 'bg-[#EDF4E9]/70 hover:bg-[#EDF4E9]'
                          : 'bg-rose-50/75 hover:bg-rose-50'
                      }`}
                    >
                      <td className="py-3.5 px-5 whitespace-nowrap text-xs text-[#5C5C5C]">
                        {formatDateId(tx.date)}
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-[#292A29] max-w-[360px]">
                        {tx.description}
                      </td>
                      <td
                        className={`py-3.5 px-5 text-right text-sm font-bold tabular-nums whitespace-nowrap ${
                          isIncome ? 'text-[#28422E]' : 'text-rose-700'
                        }`}
                      >
                        {isIncome ? '+' : '−'} {formatRupiah(tx.amount)}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setDetailTarget(tx)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-[#EAE8E6] hover:border-[#8D67B1] text-xs font-bold text-[#5B3D78] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Lihat Detail
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(tx)}
                            className="p-2 rounded-lg text-[#5C5C5C] hover:text-[#8D67B1] hover:bg-white/80"
                            title="Edit"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(tx)}
                            className="p-2 rounded-lg text-[#737373] hover:text-rose-600 hover:bg-white/80"
                            title="Hapus"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Transaction Detail Modal */}
      <Modal
        open={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title="Detail Lengkap Transaksi"
        subtitle={detailTarget ? formatDateId(detailTarget.date) : ''}
        size="md"
        footer={
          detailTarget && (
            <>
              <button
                type="button"
                onClick={() => {
                  const tx = detailTarget;
                  setDetailTarget(null);
                  openEdit(tx);
                }}
                className={btnOutlineClass}
              >
                <Edit3 className="w-4 h-4" />
                Edit Transaksi
              </button>
            </>
          )
        }
      >
        {detailTarget && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between gap-2">
              <StatusBadge
                label={detailTarget.type}
                tone={detailTarget.type === 'Pemasukan' ? 'sage' : 'rose'}
              />
              <StatusBadge
                label={detailTarget.approvedForPublic ? 'Tampil di Publik' : 'Privat (Admin)'}
                tone={detailTarget.approvedForPublic ? 'sage' : 'neutral'}
              />
            </div>

            <div
              className={`rounded-2xl p-4 border ${
                detailTarget.type === 'Pemasukan'
                  ? 'bg-[#EDF4E9] border-[#C2D8B6]'
                  : 'bg-rose-50 border-rose-200'
              }`}
            >
              <p className="text-xs text-[#5C5C5C]">Nominal ({detailTarget.category})</p>
              <p
                className={`font-display text-3xl tabular-nums mt-0.5 ${
                  detailTarget.type === 'Pemasukan' ? 'text-[#28422E]' : 'text-rose-800'
                }`}
              >
                {detailTarget.type === 'Pemasukan' ? '+ ' : '− '}
                {formatRupiah(detailTarget.amount)}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#737373]">Uraian / Keterangan</p>
              <p className="font-semibold text-[#292A29] mt-0.5">{detailTarget.description}</p>
            </div>

            {detailTarget.donorName && (
              <div className="rounded-2xl bg-[#FAF7FD] border border-[#EFEAF5] p-3.5">
                <p className="text-xs font-bold text-[#745097] inline-flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5" />
                  Nama Donatur (Privat Admin)
                </p>
                <p className="text-sm font-medium text-[#292A29] mt-0.5">{detailTarget.donorName}</p>
              </div>
            )}

            {detailTarget.proofNote && (
              <div>
                <p className="text-xs text-[#737373]">Catatan Tambahan (Privat Admin)</p>
                <p className="text-sm text-[#292A29] mt-0.5 whitespace-pre-line">
                  {detailTarget.proofNote}
                </p>
              </div>
            )}

            {detailTarget.proofImage && (
              <div className="space-y-1.5">
                <p className="text-xs text-[#737373]">
                  Referensi Bukti — Foto Nota (Privat Admin)
                  {detailTarget.proofFileName ? ` • ${detailTarget.proofFileName}` : ''}
                </p>
                <div className="rounded-2xl border border-[#EFEAF5] bg-[#FAF7FD] p-2.5 overflow-hidden">
                  <img
                    src={detailTarget.proofImage}
                    alt={detailTarget.proofFileName || 'Foto Nota Bukti Transaksi'}
                    className="max-h-64 w-auto mx-auto rounded-xl object-contain"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Form Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={form.id ? 'Edit Transaksi' : `Catat ${form.type} Baru`}
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setFormOpen(false)} className={btnOutlineClass}>
              Batal
            </button>
            <button type="submit" form="donation-form" className={btnPrimaryClass}>
              Simpan Transaksi
            </button>
          </>
        }
      >
        <form id="donation-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <FieldLabel>Jenis</FieldLabel>
              <select
                className={inputClass}
                value={form.type}
                onChange={(e) => {
                  const type = e.target.value as TransactionType;
                  setForm({
                    ...form,
                    type,
                    category: type === 'Pemasukan' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0],
                  });
                }}
              >
                <option value="Pemasukan">Pemasukan</option>
                <option value="Pengeluaran">Pengeluaran</option>
              </select>
            </div>
            <div>
              <FieldLabel>Tanggal</FieldLabel>
              <input
                type="date"
                className={inputClass}
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div>
              <FieldLabel>Kategori</FieldLabel>
              <select
                className={inputClass}
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <FieldLabel required>Nominal (Rupiah)</FieldLabel>
            <input
              type="number"
              min={1}
              className={inputClass}
              value={form.amount || ''}
              onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
              placeholder="Contoh: 1500000"
              required
            />
          </div>

          <div>
            <FieldLabel required>Uraian / Keterangan Transaksi</FieldLabel>
            <input
              className={inputClass}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Jangan cantumkan nama lengkap donatur pribadi di sini"
              required
            />
          </div>

          {form.type === 'Pemasukan' && (
            <div>
              <FieldLabel>Nama Donatur (Privat — Tidak Tampil di Publik)</FieldLabel>
              <input
                className={inputClass}
                value={form.donorName || ''}
                onChange={(e) => setForm({ ...form, donorName: e.target.value })}
                placeholder="Disimpan hanya untuk arsip internal admin"
              />
            </div>
          )}

          <div>
            <FieldLabel>Catatan (Opsional, Privat)</FieldLabel>
            <textarea
              rows={2}
              className={inputClass}
              value={form.proofNote || ''}
              onChange={(e) => setForm({ ...form, proofNote: e.target.value })}
              placeholder="Tulis catatan tambahan transaksi jika diperlukan (opsional)..."
            />
          </div>

          <div className="space-y-2">
            <FieldLabel>Referensi Bukti — Foto Nota (Opsional, Privat)</FieldLabel>
            {form.proofImage ? (
              <div className="rounded-2xl border-2 border-[#EAD6FF] bg-[#FAF7FD] p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#5B3D78] truncate">
                    <ImageIcon className="w-4 h-4 shrink-0 text-[#8D67B1]" />
                    <span className="truncate">{form.proofFileName || 'Foto nota terlampir'}</span>
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <label className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#EAD6FF] text-xs font-bold text-[#5B3D78] hover:bg-[#EAD6FF] cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      Ganti Foto
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleProofImageUpload}
                        className="sr-only"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, proofImage: '', proofFileName: '' }))
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      Hapus
                    </button>
                  </div>
                </div>
                <div className="rounded-xl bg-white border border-[#EFEAF5] p-2">
                  <img
                    src={form.proofImage}
                    alt={form.proofFileName || 'Pratinjau foto nota'}
                    className="max-h-44 w-auto mx-auto rounded-lg object-contain"
                  />
                </div>
              </div>
            ) : (
              <label className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border-2 border-dashed border-[#D7C2EC] bg-[#FAF7FD] hover:bg-[#F6F0FA] hover:border-[#8D67B1] px-4 py-3.5 cursor-pointer transition-colors">
                <div className="flex items-center gap-3 text-left">
                  <span className="w-10 h-10 rounded-xl bg-[#EAD6FF] text-[#6F4D91] flex items-center justify-center shrink-0">
                    <ImageIcon className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-[#292A29]">
                      Unggah Foto Nota / Bukti Transaksi
                    </p>
                    <p className="text-[11px] text-[#737373]">
                      Opsional • Format JPG, PNG, atau WEBP (maks. 2 MB)
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#EAD6FF] text-xs font-bold text-[#5B3D78] shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  Pilih Foto
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProofImageUpload}
                  className="sr-only"
                />
              </label>
            )}
          </div>

          <label className="flex items-center gap-2.5 text-sm text-[#292A29] cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={form.approvedForPublic}
              onChange={(e) => setForm({ ...form, approvedForPublic: e.target.checked })}
              className="w-4 h-4 accent-[#5D8B68]"
            />
            Tampilkan ringkasan transaksi ini di halaman Transparansi Donasi publik
          </label>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Transaksi?"
        description={`Transaksi "${deleteTarget?.description}" sebesar ${formatRupiah(
          deleteTarget?.amount || 0
        )} akan dihapus. Saldo akan dihitung ulang otomatis.`}
        confirmLabel="Hapus Transaksi"
        onConfirm={() => {
          if (deleteTarget) deleteDonation(deleteTarget.id);
          showToast('Transaksi dihapus', 'info');
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
