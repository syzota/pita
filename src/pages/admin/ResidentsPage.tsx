import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Eye,
  MessageCircle,
  LogOut,
  Trash2,
  Users,
  Clock,
  Edit3,
  Download,
  FileSpreadsheet,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  ConfirmDialog,
  EmptyState,
  FieldLabel,
  Modal,
  StatusBadge,
  btnOutlineClass,
  btnPrimaryClass,
  btnSageClass,
  getResidentTone,
  inputClass,
} from '../../components/common/UI';
import { WhatsAppModal } from '../../components/common/WhatsAppModal';
import { formatAgeLabel, formatDateId } from '../../utils/format';
import {
  INDONESIAN_MONTHS,
  buildNormalizedResidentRecords,
  exportResidentsExcel,
  getAvailableReportYears,
  getMonthlyResidentReport,
  getYearlyResidentReport,
} from '../../utils/residentReport';
import { Resident, ResidentStatus } from '../../types';

export const ResidentsPage: React.FC = () => {
  const {
    db,
    addResident,
    updateResident,
    addResidentNote,
    updateResidentStatus,
    deleteResident,
  } = useData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'all' | 'active' | 'history'>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Resident | null>(null);
  const [newNote, setNewNote] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Resident | null>(null);
  const [waResident, setWaResident] = useState<Resident | null>(null);

  // Add / Edit modal (Tanpa penempatan kamar & ID penyinggah)
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    patientName: '',
    patientDob: '',
    diagnosis: '',
    patientPhone: '',
    originCity: '',
    companionName: '',
    companionPhone: '',
    arrivalDate: new Date().toISOString().slice(0, 10),
    expectedDepartureDate: '',
    status: 'Aktif' as ResidentStatus,
    operationalNotes: '',
  });

  // Departure modal
  const [departureTarget, setDepartureTarget] = useState<Resident | null>(null);
  const [departureDate, setDepartureDate] = useState(new Date().toISOString().slice(0, 10));
  const [departureNote, setDepartureNote] = useState('');

  // Download Data Excel modal
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [downloadMode, setDownloadMode] = useState<'month' | 'year'>('month');
  const [reportYear, setReportYear] = useState<number>(() => new Date().getFullYear());
  const [reportMonthIndex, setReportMonthIndex] = useState<number>(() => new Date().getMonth());
  const [exporting, setExporting] = useState(false);

  const availableYears = useMemo(
    () => getAvailableReportYears(db.residents, db.applications),
    [db.residents, db.applications]
  );

  const normalizedReportRecords = useMemo(
    () => buildNormalizedResidentRecords(db.residents, db.applications),
    [db.residents, db.applications]
  );

  const monthPreview = useMemo(
    () => getMonthlyResidentReport(normalizedReportRecords, reportYear, reportMonthIndex),
    [normalizedReportRecords, reportYear, reportMonthIndex]
  );

  const yearPreview = useMemo(
    () => getYearlyResidentReport(normalizedReportRecords, reportYear),
    [normalizedReportRecords, reportYear]
  );

  const handleDownloadExcel = async () => {
    setExporting(true);
    try {
      const res = await exportResidentsExcel(
        db.residents,
        db.applications,
        downloadMode === 'month'
          ? { mode: 'month', year: reportYear, monthIndex: reportMonthIndex }
          : { mode: 'year', year: reportYear }
      );
      showToast(
        'File Excel berhasil diunduh',
        'success',
        `${res.fileName} (${res.sheets} halaman/sheet)`
      );
      setDownloadOpen(false);
    } catch {
      showToast('Gagal membuat file Excel', 'error');
    } finally {
      setExporting(false);
    }
  };

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.residents
      .filter((r) => {
        if (tab === 'active') return r.status === 'Aktif';
        if (tab === 'history') return r.status !== 'Aktif';
        return true;
      })
      .filter(
        (r) =>
          !q ||
          r.patientName.toLowerCase().includes(q) ||
          r.diagnosis.toLowerCase().includes(q) ||
          r.originCity.toLowerCase().includes(q) ||
          r.companionName.toLowerCase().includes(q)
      )
      .sort((a, b) => b.arrivalDate.localeCompare(a.arrivalDate));
  }, [db.residents, tab, search]);

  const allCount = db.residents.length;
  const activeCount = db.residents.filter((r) => r.status === 'Aktif').length;
  const historyCount = db.residents.filter((r) => r.status !== 'Aktif').length;

  const openAdd = () => {
    setEditingId(null);
    setForm({
      patientName: '',
      patientDob: '',
      diagnosis: '',
      patientPhone: '',
      originCity: '',
      companionName: '',
      companionPhone: '',
      arrivalDate: new Date().toISOString().slice(0, 10),
      expectedDepartureDate: '',
      status: 'Aktif',
      operationalNotes: '',
    });
    setFormOpen(true);
  };

  const openEdit = (r: Resident) => {
    setEditingId(r.id);
    setForm({
      patientName: r.patientName,
      patientDob: r.patientDob,
      diagnosis: r.diagnosis,
      patientPhone: r.patientPhone,
      originCity: r.originCity,
      companionName: r.companionName,
      companionPhone: r.companionPhone,
      arrivalDate: r.arrivalDate,
      expectedDepartureDate: r.expectedDepartureDate,
      status: r.status,
      operationalNotes: r.operationalNotes,
    });
    setFormOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patientName.trim() || !form.companionName.trim()) {
      showToast('Nama pasien dan pendamping wajib diisi', 'error');
      return;
    }
    const actor = currentUser?.name || 'Admin';
    if (editingId) {
      updateResident(editingId, form, 'Data profil penyinggah diperbarui.', actor);
      showToast('Data penyinggah diperbarui', 'success');
      if (selected?.id === editingId) setSelected(null);
    } else {
      addResident(form, actor);
      showToast('Penyinggah baru ditambahkan', 'success');
    }
    setFormOpen(false);
  };

  const handleAddNote = () => {
    if (!selected || !newNote.trim()) return;
    const actor = currentUser?.name || 'Admin';
    addResidentNote(selected.id, newNote.trim(), actor);
    const updated = db.residents.find((r) => r.id === selected.id);
    if (updated) {
      setSelected({
        ...updated,
        history: [
          ...updated.history,
          {
            id: `temp-${Date.now()}`,
            date: new Date().toISOString(),
            type: 'Catatan',
            description: newNote.trim(),
            actor,
          },
        ],
      });
    }
    setNewNote('');
    showToast('Catatan operasional ditambahkan', 'success');
  };

  const handleConfirmDeparture = () => {
    if (!departureTarget) return;
    updateResidentStatus(
      departureTarget.id,
      'Selesai Singgah',
      departureNote || 'Masa singgah selesai.',
      currentUser?.name || 'Admin',
      departureDate
    );
    showToast(
      'Kepulangan berhasil dicatat',
      'success',
      `${departureTarget.patientName} dipindahkan ke Riwayat Penyinggah.`
    );
    setDepartureTarget(null);
    setSelected(null);
    setDepartureNote('');
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteResident(deleteTarget.id);
    showToast('Data penyinggah dihapus', 'info');
    if (selected?.id === deleteTarget.id) setSelected(null);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="sticker-card rounded-[26px] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('all')}
            className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
              tab === 'all'
                ? 'bg-[#8D67B1] border-[#8D67B1] text-white'
                : 'bg-[#FAF7FD] border-[#EFEAF5] text-[#525252]'
            }`}
          >
            Semua ({allCount})
          </button>
          <button
            type="button"
            onClick={() => setTab('active')}
            className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
              tab === 'active'
                ? 'bg-[#5D8B68] border-[#5D8B68] text-white'
                : 'bg-[#FAF7FD] border-[#EFEAF5] text-[#525252]'
            }`}
          >
            Penyinggah Aktif ({activeCount})
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
              tab === 'history'
                ? 'bg-[#745097] border-[#745097] text-white'
                : 'bg-[#FAF7FD] border-[#EFEAF5] text-[#525252]'
            }`}
          >
            Riwayat Penyinggah ({historyCount})
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative sm:w-64">
            <Search className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, penyakit, daerah..."
              className={`${inputClass} pl-10 py-2 text-xs rounded-full`}
            />
          </div>
          <button
            type="button"
            onClick={() => setDownloadOpen(true)}
            className={`${btnOutlineClass} whitespace-nowrap`}
          >
            <Download className="w-4 h-4" />
            Download Data
          </button>
          <button type="button" onClick={openAdd} className={`${btnPrimaryClass} whitespace-nowrap`}>
            <Plus className="w-4 h-4" />
            Tambah Penyinggah
          </button>
        </div>
      </div>

      {/* Table (Tanpa ID, tanpa kamar, tanpa tombol WA di tampilan awal) */}
      <div className="sticker-card rounded-[28px] overflow-hidden">
        {list.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={<Users className="w-6 h-6" />}
              title="Belum ada data penyinggah"
              description="Data penyinggah otomatis masuk saat pengajuan diterima, atau bisa ditambahkan langsung."
            />
          </div>
        ) : (
          <>
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAF7FD] border-b border-[#EFEAF5] text-[11px] font-bold uppercase tracking-wider text-[#737373]">
                    <th className="py-3.5 px-5">Nama & Usia</th>
                    <th className="py-3.5 px-5">Penyakit</th>
                    <th className="py-3.5 px-5">Asal Daerah</th>
                    <th className="py-3.5 px-5">Nama Pendamping</th>
                    <th className="py-3.5 px-5">Status</th>
                    <th className="py-3.5 px-5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3EFF8] text-sm">
                  {list.map((r) => (
                    <tr key={r.id} className="hover:bg-[#FAF7FD]/70">
                      <td className="py-3.5 px-5">
                        <p className="font-bold text-[#292A29]">{r.patientName}</p>
                        <p className="text-xs text-[#5D8B68] font-medium">
                          Usia: {formatAgeLabel(r.patientDob)}
                        </p>
                      </td>
                      <td className="py-3.5 px-5 text-[#525252] max-w-[220px]">
                        <p className="truncate">{r.diagnosis}</p>
                      </td>
                      <td className="py-3.5 px-5 text-[#292A29] font-medium whitespace-nowrap">
                        {r.originCity}
                      </td>
                      <td className="py-3.5 px-5">
                        <p className="text-[#292A29] font-medium">{r.companionName}</p>
                        <p className="text-xs text-[#737373]">{r.companionPhone}</p>
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <StatusBadge label={r.status} tone={getResidentTone(r.status)} />
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setSelected(r)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAD6FF]/60 hover:bg-[#8D67B1] text-[#5B3D78] hover:text-white text-xs font-bold cursor-pointer transition-colors"
                            title="Lihat profil lengkap"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Profil
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(r)}
                            className="p-2 rounded-lg text-[#5C5C5C] hover:text-[#292A29] hover:bg-[#F3F1ED]"
                            title="Edit"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          {r.status === 'Aktif' && (
                            <button
                              type="button"
                              onClick={() => setDepartureTarget(r)}
                              className="p-2 rounded-lg text-amber-700 hover:bg-amber-50"
                              title="Catat kepulangan"
                            >
                              <LogOut className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(r)}
                            className="p-2 rounded-lg text-[#737373] hover:text-rose-600 hover:bg-rose-50"
                            title="Hapus"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lg:hidden divide-y divide-[#F3EFF8]">
              {list.map((r) => (
                <div key={r.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-[#292A29]">{r.patientName}</p>
                      <p className="text-xs text-[#5D8B68]">
                        {formatAgeLabel(r.patientDob)} • {r.originCity}
                      </p>
                    </div>
                    <StatusBadge label={r.status} tone={getResidentTone(r.status)} />
                  </div>
                  <p className="text-xs text-[#5C5C5C]">{r.diagnosis}</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelected(r)}
                      className="px-3.5 py-1.5 rounded-full bg-[#EAD6FF] text-xs font-bold text-[#5B3D78]"
                    >
                      Profil & WA
                    </button>
                    {r.status === 'Aktif' && (
                      <button
                        type="button"
                        onClick={() => setDepartureTarget(r)}
                        className="px-3.5 py-1.5 rounded-full bg-amber-50 text-xs font-bold text-amber-800"
                      >
                        Catat Pulang
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Resident Profile Modal: Separated Nama & Kontak Pendamping + Usia + 3 Tombol WhatsApp */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.patientName || 'Profil Penyinggah'}
        subtitle={
          selected ? `${selected.diagnosis} • Asal ${selected.originCity}` : ''
        }
        size="xl"
        footer={
          selected && (
            <>
              <button
                type="button"
                onClick={() => setWaResident(selected)}
                className={btnOutlineClass}
              >
                <MessageCircle className="w-4 h-4 text-[#5D8B68]" />
                WhatsApp
              </button>
              {selected.status === 'Aktif' && (
                <button
                  type="button"
                  onClick={() => setDepartureTarget(selected)}
                  className={btnSageClass}
                >
                  <LogOut className="w-4 h-4" />
                  Catat Kepulangan
                </button>
              )}
            </>
          )
        }
      >
        {selected && (
          <div className="space-y-6 text-sm">
            <div className="flex items-center justify-between">
              <StatusBadge label={selected.status} tone={getResidentTone(selected.status)} />
              <span className="text-xs font-bold text-[#5D8B68]">
                Usia: {formatAgeLabel(selected.patientDob)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-[#FAF9F7] border border-[#EAE8E6] p-5">
              <div>
                <p className="text-xs text-[#737373]">Nama Penyinggah</p>
                <p className="font-bold text-[#292A29]">{selected.patientName}</p>
              </div>
              <div>
                <p className="text-xs text-[#737373]">Penyakit / Diagnosis</p>
                <p className="font-medium text-[#292A29]">{selected.diagnosis}</p>
              </div>
              <div>
                <p className="text-xs text-[#737373]">Asal Daerah</p>
                <p className="font-medium text-[#292A29]">{selected.originCity}</p>
              </div>
              <div>
                <p className="text-xs text-[#737373]">Tanggal Lahir & Usia</p>
                <p className="font-medium text-[#292A29]">
                  {selected.patientDob
                    ? `${formatDateId(selected.patientDob)} (${formatAgeLabel(selected.patientDob)})`
                    : '-'}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#737373]">Kontak HP / WA Penyinggah</p>
                <p className="font-semibold text-[#292A29]">{selected.patientPhone || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-[#737373]">Nama Pendamping</p>
                <p className="font-semibold text-[#292A29]">{selected.companionName}</p>
              </div>
              <div>
                <p className="text-xs text-[#737373]">Kontak WA Pendamping</p>
                <p className="font-semibold text-[#292A29]">{selected.companionPhone || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-[#737373]">Tanggal Masuk / Pulang</p>
                <p className="font-medium text-[#292A29]">
                  {formatDateId(selected.arrivalDate)} →{' '}
                  {formatDateId(selected.actualDepartureDate || selected.expectedDepartureDate)}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-[#737373]">Catatan Operasional</p>
                <p className="text-[#292A29]">{selected.operationalNotes || '-'}</p>
              </div>
            </div>

            {/* Add operational note */}
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Tambahkan catatan aktivitas / perkembangan singkat..."
                className={inputClass}
              />
              <button type="button" onClick={handleAddNote} className={`${btnPrimaryClass} shrink-0`}>
                Tambah Catatan
              </button>
            </div>

            <div>
              <h4 className="font-bold text-[#292A29] mb-3 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#737373]" />
                Riwayat Kronologis
              </h4>
              <div className="space-y-3 border-l-2 border-[#C2D8B6] pl-4">
                {[...selected.history]
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map((h) => (
                    <div key={h.id} className="space-y-0.5">
                      <p className="text-xs font-bold text-[#28422E]">
                        {h.type}{' '}
                        <span className="font-normal text-[#737373]">
                          • {formatDateId(h.date)} • {h.actor}
                        </span>
                      </p>
                      <p className="text-xs text-[#3E3E3E]">{h.description}</p>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Add / Edit Resident Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? 'Edit Data Penyinggah' : 'Tambah Penyinggah Baru'}
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setFormOpen(false)} className={btnOutlineClass}>
              Batal
            </button>
            <button type="submit" form="resident-form" className={btnPrimaryClass}>
              Simpan Data
            </button>
          </>
        }
      >
        <form id="resident-form" onSubmit={handleSaveForm} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel required>Nama Pasien</FieldLabel>
            <input
              className={inputClass}
              value={form.patientName}
              onChange={(e) => setForm({ ...form, patientName: e.target.value })}
              required
            />
          </div>
          <div>
            <FieldLabel>Tanggal Lahir</FieldLabel>
            <input
              type="date"
              className={inputClass}
              value={form.patientDob}
              onChange={(e) => setForm({ ...form, patientDob: e.target.value })}
            />
            {form.patientDob && (
              <p className="text-[11px] font-semibold text-[#5D8B68] mt-1">
                Usia: {formatAgeLabel(form.patientDob)}
              </p>
            )}
          </div>
          <div>
            <FieldLabel>Penyakit / Diagnosis</FieldLabel>
            <input
              className={inputClass}
              value={form.diagnosis}
              onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
            />
          </div>
          <div>
            <FieldLabel>Asal Daerah</FieldLabel>
            <input
              className={inputClass}
              value={form.originCity}
              onChange={(e) => setForm({ ...form, originCity: e.target.value })}
            />
          </div>
          <div>
            <FieldLabel>Kontak WA Penyinggah</FieldLabel>
            <input
              className={inputClass}
              value={form.patientPhone}
              onChange={(e) => setForm({ ...form, patientPhone: e.target.value })}
            />
          </div>
          <div>
            <FieldLabel required>Nama Pendamping</FieldLabel>
            <input
              className={inputClass}
              value={form.companionName}
              onChange={(e) => setForm({ ...form, companionName: e.target.value })}
              required
            />
          </div>
          <div>
            <FieldLabel>Kontak WA Pendamping</FieldLabel>
            <input
              className={inputClass}
              value={form.companionPhone}
              onChange={(e) => setForm({ ...form, companionPhone: e.target.value })}
            />
          </div>
          <div>
            <FieldLabel>Status</FieldLabel>
            <select
              className={inputClass}
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as ResidentStatus })}
            >
              <option value="Aktif">Aktif</option>
              <option value="Selesai Singgah">Selesai Singgah</option>
              <option value="Dirujuk">Dirujuk</option>
            </select>
          </div>
          <div>
            <FieldLabel>Tanggal Masuk</FieldLabel>
            <input
              type="date"
              className={inputClass}
              value={form.arrivalDate}
              onChange={(e) => setForm({ ...form, arrivalDate: e.target.value })}
            />
          </div>
          <div>
            <FieldLabel>Perkiraan Pulang</FieldLabel>
            <input
              type="date"
              className={inputClass}
              value={form.expectedDepartureDate}
              onChange={(e) => setForm({ ...form, expectedDepartureDate: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel>Catatan Operasional</FieldLabel>
            <textarea
              rows={2}
              className={inputClass}
              value={form.operationalNotes}
              onChange={(e) => setForm({ ...form, operationalNotes: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(departureTarget)}
        onClose={() => setDepartureTarget(null)}
        title="Catat Kepulangan Penyinggah"
        subtitle={departureTarget?.patientName}
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setDepartureTarget(null)} className={btnOutlineClass}>
              Batal
            </button>
            <button type="button" onClick={handleConfirmDeparture} className={btnSageClass}>
              Simpan Kepulangan
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <FieldLabel required>Tanggal Kepulangan</FieldLabel>
            <input
              type="date"
              className={inputClass}
              value={departureDate}
              onChange={(e) => setDepartureDate(e.target.value)}
            />
          </div>
          <div>
            <FieldLabel>Catatan Kepulangan</FieldLabel>
            <textarea
              rows={3}
              className={inputClass}
              value={departureNote}
              onChange={(e) => setDepartureNote(e.target.value)}
              placeholder="Contoh: Rangkaian terapi selesai, kembali ke kota asal."
            />
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Data Penyinggah?"
        description={`Data ${deleteTarget?.patientName} beserta seluruh riwayatnya akan dihapus dari prototipe.`}
        confirmLabel="Hapus Data"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {waResident && (
        <WhatsAppModal
          open={Boolean(waResident)}
          onClose={() => setWaResident(null)}
          recipientName={waResident.companionName}
          recipientPhone={waResident.companionPhone}
          primaryLabel="Pendamping"
          secondaryRecipient={{
            label: 'Penyinggah',
            name: waResident.patientName,
            phone: waResident.patientPhone,
          }}
          templates={db.whatsappTemplates}
          defaultScenario="panduan_kedatangan"
          variables={{
            companionName: waResident.companionName,
            patientName: waResident.patientName,
            referenceNumber: '-',
            arrivalDate: formatDateId(waResident.arrivalDate),
            departureDate: formatDateId(waResident.expectedDepartureDate),
            note: waResident.operationalNotes || '-',
            address: `${db.settings.contact.address}, ${db.settings.contact.city}`,
          }}
        />
      )}

      {/* Download Data Penyinggah (Per Bulan / Per Tahun 12 Halaman Sheet Excel) */}
      <Modal
        open={downloadOpen}
        onClose={() => setDownloadOpen(false)}
        title="Download Data Penyinggah (Excel)"
        subtitle="File .xlsx mencakup data mulai dari pengajuan diterima hingga riwayat kepulangan."
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setDownloadOpen(false)} className={btnOutlineClass}>
              Batal
            </button>
            <button
              type="button"
              disabled={exporting}
              onClick={handleDownloadExcel}
              className={btnSageClass}
            >
              <Download className="w-4 h-4" />
              {exporting
                ? 'Menyiapkan Excel...'
                : `Download Excel (${downloadMode === 'month' ? '1 Halaman' : '12 Halaman'})`}
            </button>
          </>
        }
      >
        <div className="space-y-5">
          <div>
            <FieldLabel>Pilih Rentang Laporan</FieldLabel>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDownloadMode('month')}
                className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                  downloadMode === 'month'
                    ? 'bg-[#F6F0FA] border-[#8D67B1]'
                    : 'bg-[#FAF9F7] border-[#EAE8E6] hover:border-[#C5B3D6]'
                }`}
              >
                <p className="text-sm font-bold text-[#292A29]">Pilih Bulan Tertentu</p>
                <p className="text-xs text-[#5C5C5C] mt-0.5">
                  1 halaman/sheet Excel berisi daftar penyinggah & ringkasan aktif/riwayat bulan pilihan.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setDownloadMode('year')}
                className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                  downloadMode === 'year'
                    ? 'bg-[#EDF4E9] border-[#5D8B68]'
                    : 'bg-[#FAF9F7] border-[#EAE8E6] hover:border-[#A7C497]'
                }`}
              >
                <p className="text-sm font-bold text-[#292A29]">Semua Bulan (Per Tahun)</p>
                <p className="text-xs text-[#5C5C5C] mt-0.5">
                  1 file Excel berisi 12 halaman/sheet (Januari–Desember) + ringkasan akhir tahun.
                </p>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {downloadMode === 'month' && (
              <div>
                <FieldLabel htmlFor="report-month">Bulan</FieldLabel>
                <select
                  id="report-month"
                  className={inputClass}
                  value={reportMonthIndex}
                  onChange={(e) => setReportMonthIndex(Number(e.target.value))}
                >
                  {INDONESIAN_MONTHS.map((name, idx) => (
                    <option key={name} value={idx}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className={downloadMode === 'year' ? 'sm:col-span-2' : ''}>
              <FieldLabel htmlFor="report-year">Tahun</FieldLabel>
              <select
                id="report-year"
                className={inputClass}
                value={reportYear}
                onChange={(e) => setReportYear(Number(e.target.value))}
              >
                {availableYears.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Live Preview Summary */}
          <div className="rounded-2xl bg-[#FAF7FD] border border-[#EFEAF5] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#5B3D78]">
              <FileSpreadsheet className="w-4 h-4 text-[#8D67B1]" />
              {downloadMode === 'month'
                ? `Ringkasan Bulan ${monthPreview.monthName} ${reportYear}`
                : `Ringkasan Akhir Tahun ${reportYear} (12 Halaman Bulanan)`}
            </div>

            {downloadMode === 'month' ? (
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl bg-[#EDF4E9] p-2.5">
                  <p className="font-display text-xl text-[#28422E]">
                    {monthPreview.activeCount}
                  </p>
                  <p className="text-[11px] text-[#3F4D40]">Aktif</p>
                </div>
                <div className="rounded-xl bg-[#EAD6FF]/60 p-2.5">
                  <p className="font-display text-xl text-[#4C3563]">
                    {monthPreview.historyCount}
                  </p>
                  <p className="text-[11px] text-[#5B3D78]">Riwayat</p>
                </div>
                <div className="rounded-xl bg-white border border-[#EAE8E6] p-2.5">
                  <p className="font-display text-xl text-[#292A29]">
                    {monthPreview.acceptedInMonthCount}
                  </p>
                  <p className="text-[11px] text-[#5C5C5C]">Diterima</p>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl bg-[#EAD6FF]/75 p-2.5">
                    <p className="font-display text-xl text-[#4C3563]">
                      {yearPreview.totalAcceptedYear}
                    </p>
                    <p className="text-[11px] font-semibold text-[#5B3D78]">
                      Total Diterima {reportYear}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#EDF4E9] p-2.5">
                    <p className="font-display text-xl text-[#28422E]">
                      {yearPreview.totalActiveYear}
                    </p>
                    <p className="text-[11px] text-[#3F4D40]">Masih Aktif</p>
                  </div>
                  <div className="rounded-xl bg-white border border-[#EAE8E6] p-2.5">
                    <p className="font-display text-xl text-[#292A29]">
                      {yearPreview.totalHistoryYear}
                    </p>
                    <p className="text-[11px] text-[#5C5C5C]">Riwayat Selesai</p>
                  </div>
                </div>
                <p className="text-[11px] text-[#737373] leading-relaxed">
                  File Excel (<code>.xlsx</code>) akan berisi <strong>12 halaman/sheet</strong> (Januari s/d Desember{' '}
                  {reportYear}), masing-masing menampilkan ringkasan aktif & riwayat bulan tersebut,
                  serta blok <strong>Ringkasan Akhir Tahun</strong> di akhir laporan.
                </p>
              </div>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
};
