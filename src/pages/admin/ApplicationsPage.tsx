import React, { useMemo, useState } from 'react';
import {
  Search,
  Eye,
  CheckCircle2,
  XCircle,
  Trash2,
  MessageCircle,
  FileText,
  Edit3,
  ClipboardList,
  Clock,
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
  getApplicationTone,
  inputClass,
} from '../../components/common/UI';
import { WhatsAppModal } from '../../components/common/WhatsAppModal';
import { formatAgeLabel, formatDateId, formatFileSize } from '../../utils/format';
import { ApplicationStatus, StayApplication, WhatsAppTemplate } from '../../types';

export const ApplicationsPage: React.FC = () => {
  const {
    db,
    updateApplication,
    acceptApplication,
    rejectApplication,
    deleteApplication,
  } = useData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | ApplicationStatus>('Semua');
  const [selected, setSelected] = useState<StayApplication | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState<Partial<StayApplication>>({});
  const [noteDraft, setNoteDraft] = useState('');

  // Accept dialog (Tanpa penempatan kamar!)
  const [acceptTarget, setAcceptTarget] = useState<StayApplication | null>(null);
  const [expectedDeparture, setExpectedDeparture] = useState('');
  const [acceptNote, setAcceptNote] = useState('');

  // Reject dialog
  const [rejectTarget, setRejectTarget] = useState<StayApplication | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<StayApplication | null>(null);
  const [waState, setWaState] = useState<{
    app: StayApplication;
    scenario: WhatsAppTemplate['scenario'];
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...db.applications]
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
      .filter((a) => {
        const matchStatus = statusFilter === 'Semua' || a.status === statusFilter;
        const matchQuery =
          !q ||
          a.referenceNumber.toLowerCase().includes(q) ||
          a.patientName.toLowerCase().includes(q) ||
          a.diagnosis.toLowerCase().includes(q) ||
          a.companionName.toLowerCase().includes(q) ||
          a.originCity.toLowerCase().includes(q);
        return matchStatus && matchQuery;
      });
  }, [db.applications, search, statusFilter]);

  const openDetail = (app: StayApplication) => {
    setSelected(app);
    setEditMode(false);
    setEditForm(app);
    setNoteDraft(app.adminNotes || '');
  };

  const handleSaveEdit = () => {
    if (!selected) return;
    updateApplication(selected.id, {
      patientName: editForm.patientName || selected.patientName,
      diagnosis: editForm.diagnosis || selected.diagnosis,
      originCity: editForm.originCity || selected.originCity,
      patientPhone: editForm.patientPhone || selected.patientPhone,
      companionName: editForm.companionName || selected.companionName,
      companionPhone: editForm.companionPhone || selected.companionPhone,
      requestedArrivalDate: editForm.requestedArrivalDate || selected.requestedArrivalDate,
      expectedDuration: editForm.expectedDuration || selected.expectedDuration,
      adminNotes: noteDraft,
    });
    const updated = { ...selected, ...editForm, adminNotes: noteDraft } as StayApplication;
    setSelected(updated);
    setEditMode(false);
    showToast('Data pengajuan diperbarui', 'success');
  };

  const handleSaveNoteOnly = () => {
    if (!selected) return;
    updateApplication(selected.id, { adminNotes: noteDraft });
    setSelected({ ...selected, adminNotes: noteDraft });
    showToast('Catatan admin disimpan', 'success');
  };

  const openAcceptModal = (app: StayApplication) => {
    setAcceptTarget(app);
    const arr = new Date(app.requestedArrivalDate);
    if (!Number.isNaN(arr.getTime())) {
      arr.setDate(arr.getDate() + 7);
      setExpectedDeparture(arr.toISOString().slice(0, 10));
    } else {
      setExpectedDeparture('');
    }
    setAcceptNote('');
  };

  const handleConfirmAccept = () => {
    if (!acceptTarget) return;
    const res = acceptApplication(acceptTarget.id, {
      expectedDepartureDate: expectedDeparture,
      note: acceptNote,
      actor: currentUser?.name || 'Admin',
    });
    showToast(
      res.ok ? 'Pengajuan diterima' : 'Gagal memproses',
      res.ok ? 'success' : 'error',
      res.message
    );
    if (selected?.id === acceptTarget.id) {
      setSelected(null);
    }
    setWaState({ app: acceptTarget, scenario: 'pengajuan_diterima' });
    setAcceptTarget(null);
  };

  const handleConfirmReject = () => {
    if (!rejectTarget) return;
    rejectApplication(
      rejectTarget.id,
      rejectReason || 'Kapasitas atau kebutuhan perawatan belum sesuai.',
      currentUser?.name || 'Admin'
    );
    showToast('Pengajuan ditolak', 'info', 'Status dan catatan penolakan telah disimpan di riwayat.');
    if (selected?.id === rejectTarget.id) {
      setSelected(null);
    }
    setWaState({
      app: { ...rejectTarget, adminNotes: rejectReason },
      scenario: 'pengajuan_ditolak',
    });
    setRejectTarget(null);
    setRejectReason('');
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteApplication(deleteTarget.id);
    showToast('Pengajuan dihapus', 'info');
    if (selected?.id === deleteTarget.id) setSelected(null);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="sticker-card rounded-[26px] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {(['Semua', 'Menunggu Verifikasi', 'Diterima', 'Ditolak'] as const).map((st) => {
            const count =
              st === 'Semua'
                ? db.applications.length
                : db.applications.filter((a) => a.status === st).length;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#8D67B1] border-[#8D67B1] text-white'
                    : 'bg-[#FAF7FD] border-[#EFEAF5] text-[#525252] hover:border-[#8D67B1]'
                }`}
              >
                {st} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari ID, pasien, diagnosis..."
            className={`${inputClass} pl-10 py-2 rounded-full`}
          />
        </div>
      </div>

      <div className="sticker-card rounded-[28px] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={<ClipboardList className="w-6 h-6" />}
              title="Tidak ada pengajuan"
              description="Belum ada pengajuan singgah yang sesuai dengan pencarian atau filter status."
            />
          </div>
        ) : (
          <>
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAF7FD] border-b border-[#EFEAF5] text-[11px] font-bold uppercase tracking-wider text-[#737373]">
                    <th className="py-3 px-4">Ref / Tanggal</th>
                    <th className="py-3 px-4">Pasien & Diagnosis</th>
                    <th className="py-3 px-4">Pendamping</th>
                    <th className="py-3 px-4">Tiba</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3EFF8] text-sm">
                  {filtered.map((app) => (
                    <tr key={app.id} className="hover:bg-[#FAF7FD]/70 transition-colors">
                      <td className="py-3 px-4 font-mono text-[11px] text-[#5B3D78] whitespace-nowrap">
                        {app.referenceNumber}
                        <span className="block font-sans text-[11px] text-[#8A8A8A]">
                          {formatDateId(app.submittedAt)}
                        </span>
                      </td>
                      <td className="py-3 px-4 max-w-[240px]">
                        <p className="font-bold text-[#292A29] leading-snug">{app.patientName}</p>
                        <p className="text-xs text-[#525252] truncate">{app.diagnosis}</p>
                        <p className="text-[11px] text-[#8A8A8A]">
                          {app.originCity} • {formatAgeLabel(app.patientDob)}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-[#292A29] text-xs font-semibold">{app.companionName}</p>
                        <p className="text-[11px] text-[#737373]">{app.companionPhone}</p>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-xs text-[#525252]">
                        {formatDateId(app.requestedArrivalDate)}
                        <span className="block text-[11px] text-[#8A8A8A]">{app.expectedDuration}</span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <StatusBadge label={app.status} tone={getApplicationTone(app.status)} />
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => openDetail(app)}
                            className="p-2 rounded-lg text-[#5C5C5C] hover:text-[#8D67B1] hover:bg-[#EAD6FF]/40"
                            title="Detail pengajuan"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setWaState({
                                app,
                                scenario:
                                  app.status === 'Diterima'
                                    ? 'pengajuan_diterima'
                                    : app.status === 'Ditolak'
                                    ? 'pengajuan_ditolak'
                                    : 'diterima_verifikasi',
                              })
                            }
                            className="p-2 rounded-lg text-[#5D8B68] hover:bg-[#EDF4E9]"
                            title="Siapkan pesan WhatsApp"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </button>
                          {app.status === 'Menunggu Verifikasi' && (
                            <>
                              <button
                                type="button"
                                onClick={() => openAcceptModal(app)}
                                className="p-2 rounded-lg text-[#486E51] hover:bg-[#EDF4E9]"
                                title="Terima pengajuan"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setRejectTarget(app)}
                                className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                                title="Tolak pengajuan"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(app)}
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
              {filtered.map((app) => (
                <div key={app.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-[11px] text-[#745097]">{app.referenceNumber}</p>
                      <p className="font-bold text-[#292A29]">{app.patientName}</p>
                      <p className="text-xs text-[#737373]">
                        {app.diagnosis} • {formatAgeLabel(app.patientDob)}
                      </p>
                    </div>
                    <StatusBadge label={app.status} tone={getApplicationTone(app.status)} />
                  </div>
                  <div className="text-xs text-[#5C5C5C] space-y-0.5">
                    <p>
                      Pendamping: {app.companionName} ({app.companionPhone})
                    </p>
                    <p>
                      Rencana tiba: {formatDateId(app.requestedArrivalDate)} • {app.expectedDuration}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openDetail(app)}
                      className="px-3 py-1.5 rounded-full border border-[#EAE8E6] text-xs font-bold"
                    >
                      Detail
                    </button>
                    <button
                      type="button"
                      onClick={() => setWaState({ app, scenario: 'diterima_verifikasi' })}
                      className="px-3 py-1.5 rounded-full bg-[#EDF4E9] text-xs font-bold text-[#28422E]"
                    >
                      WhatsApp
                    </button>
                    {app.status === 'Menunggu Verifikasi' && (
                      <>
                        <button
                          type="button"
                          onClick={() => openAcceptModal(app)}
                          className="px-3 py-1.5 rounded-full bg-[#5D8B68] text-xs font-bold text-white"
                        >
                          Terima
                        </button>
                        <button
                          type="button"
                          onClick={() => setRejectTarget(app)}
                          className="px-3 py-1.5 rounded-full bg-rose-50 text-xs font-bold text-rose-700"
                        >
                          Tolak
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Application Detail Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.patientName || 'Detail Pengajuan'}
        subtitle={
          selected ? `${selected.referenceNumber} • Diajukan ${formatDateId(selected.submittedAt)}` : ''
        }
        size="xl"
        footer={
          selected && (
            <>
              <button
                type="button"
                onClick={() =>
                  setWaState({
                    app: selected,
                    scenario:
                      selected.status === 'Diterima'
                        ? 'pengajuan_diterima'
                        : selected.status === 'Ditolak'
                        ? 'pengajuan_ditolak'
                        : 'diterima_verifikasi',
                  })
                }
                className={btnOutlineClass}
              >
                <MessageCircle className="w-4 h-4 text-[#5D8B68]" />
                WhatsApp
              </button>
              {editMode ? (
                <button type="button" onClick={handleSaveEdit} className={btnPrimaryClass}>
                  Simpan Perubahan
                </button>
              ) : (
                <button type="button" onClick={() => setEditMode(true)} className={btnOutlineClass}>
                  <Edit3 className="w-4 h-4" />
                  Edit Data
                </button>
              )}
              {selected.status === 'Menunggu Verifikasi' && (
                <>
                  <button
                    type="button"
                    onClick={() => setRejectTarget(selected)}
                    className="px-5 py-2.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 text-sm font-bold transition-colors"
                  >
                    Tolak
                  </button>
                  <button
                    type="button"
                    onClick={() => openAcceptModal(selected)}
                    className={btnSageClass}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Terima & Jadikan Penyinggah
                  </button>
                </>
              )}
            </>
          )
        }
      >
        {selected && (
          <div className="space-y-6 text-sm">
            <div className="flex items-center justify-between gap-3">
              <StatusBadge label={selected.status} tone={getApplicationTone(selected.status)} />
              {selected.linkedResidentId && (
                <span className="text-xs text-[#28422E] bg-[#EDF4E9] px-3 py-1 rounded-full font-bold">
                  Terhubung ke Data Penyinggah Aktif
                </span>
              )}
            </div>

            {!editMode ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-[#FAF9F7] border border-[#EAE8E6] p-5">
                <div>
                  <p className="text-xs text-[#737373]">Nama Pasien</p>
                  <p className="font-bold text-[#292A29]">{selected.patientName}</p>
                </div>
                <div>
                  <p className="text-xs text-[#737373]">Tanggal Lahir & Usia</p>
                  <p className="font-medium text-[#292A29]">
                    {formatDateId(selected.patientDob)} ({formatAgeLabel(selected.patientDob)})
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#737373]">Diagnosis</p>
                  <p className="font-medium text-[#292A29]">{selected.diagnosis}</p>
                </div>
                <div>
                  <p className="text-xs text-[#737373]">Kota Asal</p>
                  <p className="font-medium text-[#292A29]">{selected.originCity}</p>
                </div>
                <div>
                  <p className="text-xs text-[#737373]">HP / WA Pasien</p>
                  <p className="font-medium text-[#292A29]">{selected.patientPhone}</p>
                </div>
                <div>
                  <p className="text-xs text-[#737373]">Nama Pendamping</p>
                  <p className="font-medium text-[#292A29]">{selected.companionName}</p>
                </div>
                <div>
                  <p className="text-xs text-[#737373]">Kontak WA Pendamping</p>
                  <p className="font-medium text-[#292A29]">{selected.companionPhone}</p>
                </div>
                <div>
                  <p className="text-xs text-[#737373]">Rencana Kedatangan</p>
                  <p className="font-medium text-[#292A29]">
                    {formatDateId(selected.requestedArrivalDate)} • {selected.expectedDuration}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-[#737373]">Keterangan Tambahan Pemohon</p>
                  <p className="text-[#292A29] leading-relaxed">{selected.additionalInfo || '-'}</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-[#FAF9F7] border border-[#EAE8E6] p-5">
                <div>
                  <FieldLabel>Nama Pasien</FieldLabel>
                  <input
                    className={inputClass}
                    value={editForm.patientName || ''}
                    onChange={(e) => setEditForm({ ...editForm, patientName: e.target.value })}
                  />
                </div>
                <div>
                  <FieldLabel>Diagnosis</FieldLabel>
                  <input
                    className={inputClass}
                    value={editForm.diagnosis || ''}
                    onChange={(e) => setEditForm({ ...editForm, diagnosis: e.target.value })}
                  />
                </div>
                <div>
                  <FieldLabel>Nama Pendamping</FieldLabel>
                  <input
                    className={inputClass}
                    value={editForm.companionName || ''}
                    onChange={(e) => setEditForm({ ...editForm, companionName: e.target.value })}
                  />
                </div>
                <div>
                  <FieldLabel>WA Pendamping</FieldLabel>
                  <input
                    className={inputClass}
                    value={editForm.companionPhone || ''}
                    onChange={(e) => setEditForm({ ...editForm, companionPhone: e.target.value })}
                  />
                </div>
                <div>
                  <FieldLabel>Rencana Kedatangan</FieldLabel>
                  <input
                    type="date"
                    className={inputClass}
                    value={editForm.requestedArrivalDate || ''}
                    onChange={(e) =>
                      setEditForm({ ...editForm, requestedArrivalDate: e.target.value })
                    }
                  />
                </div>
                <div>
                  <FieldLabel>Perkiraan Durasi</FieldLabel>
                  <input
                    className={inputClass}
                    value={editForm.expectedDuration || ''}
                    onChange={(e) => setEditForm({ ...editForm, expectedDuration: e.target.value })}
                  />
                </div>
              </div>
            )}

            {/* Supporting Documents (up to 3) & Keterangan */}
            <div className="space-y-3">
              <h4 className="font-bold text-[#292A29]">
                Dokumen Pendukung ({selected.supportingDocs?.length || 0} file)
              </h4>
              {selected.supportingDocs && selected.supportingDocs.length > 0 ? (
                <div className="space-y-2.5">
                  {selected.supportingDocs.map((doc, idx) => (
                    <div
                      key={`${doc.fileName}-${idx}`}
                      className="rounded-2xl border border-[#EAE8E6] p-3.5 space-y-2"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-[#EAD6FF]/50 text-[#745097]">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-[#292A29]">
                            {idx + 1}. {doc.fileName}
                          </p>
                          <p className="text-xs text-[#737373]">
                            {doc.fileType} • {formatFileSize(doc.fileSize)}
                          </p>
                        </div>
                      </div>
                      {doc.previewDataUrl && (
                        <img
                          src={doc.previewDataUrl}
                          alt={`Pratinjau ${doc.fileName}`}
                          className="max-h-56 rounded-xl object-contain bg-[#FAF9F7] border border-[#EAE8E6]"
                        />
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#737373]">Tidak ada dokumen terlampir.</p>
              )}

              <div className="rounded-2xl bg-[#FAF7FD] border border-[#EFEAF5] p-3.5">
                <p className="text-xs font-bold text-[#5B3D78]">Keterangan Dokumen Pendukung</p>
                <p className="text-xs text-[#292A29] mt-1 leading-relaxed">
                  {selected.supportingDocNotes || '-'}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <FieldLabel htmlFor="admin-notes">Catatan Administratif</FieldLabel>
              <textarea
                id="admin-notes"
                rows={3}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Tambahkan catatan verifikasi atau tindak lanjut..."
                className={inputClass}
              />
              {!editMode && (
                <button
                  type="button"
                  onClick={handleSaveNoteOnly}
                  className="text-xs font-bold text-[#8D67B1] hover:underline cursor-pointer"
                >
                  Simpan catatan saja
                </button>
              )}
            </div>

            <div>
              <h4 className="font-bold text-[#292A29] mb-3 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#737373]" />
                Riwayat Status
              </h4>
              <div className="space-y-3 border-l-2 border-[#E4D5F0] pl-4">
                {selected.statusHistory.map((h) => (
                  <div key={h.id} className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge label={h.status} tone={getApplicationTone(h.status)} />
                      <span className="text-xs text-[#737373]">
                        {formatDateId(h.date)} • {h.actor}
                      </span>
                    </div>
                    <p className="text-xs text-[#525252]">{h.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Accept Modal (Tanpa Penempatan Kamar) */}
      <Modal
        open={Boolean(acceptTarget)}
        onClose={() => setAcceptTarget(null)}
        title="Terima Pengajuan Singgah"
        subtitle={
          acceptTarget
            ? `Data ${acceptTarget.patientName} akan otomatis dibuat di Data Penyinggah Aktif.`
            : ''
        }
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setAcceptTarget(null)} className={btnOutlineClass}>
              Batal
            </button>
            <button type="button" onClick={handleConfirmAccept} className={btnSageClass}>
              <CheckCircle2 className="w-4 h-4" />
              Konfirmasi Terima
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <FieldLabel htmlFor="exp-dep" required>
              Perkiraan Tanggal Kepulangan
            </FieldLabel>
            <input
              id="exp-dep"
              type="date"
              className={inputClass}
              value={expectedDeparture}
              onChange={(e) => setExpectedDeparture(e.target.value)}
            />
          </div>
          <div>
            <FieldLabel htmlFor="acc-note">Catatan Persetujuan (Opsional)</FieldLabel>
            <textarea
              id="acc-note"
              rows={2}
              className={inputClass}
              value={acceptNote}
              onChange={(e) => setAcceptNote(e.target.value)}
              placeholder="Contoh: Keluarga sudah dihubungi untuk konfirmasi kedatangan."
            />
          </div>
        </div>
      </Modal>

      {/* Reject Modal */}
      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Tolak Pengajuan Singgah"
        subtitle={rejectTarget ? `Pemohon: ${rejectTarget.patientName}` : ''}
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setRejectTarget(null)} className={btnOutlineClass}>
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmReject}
              className="px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold transition-colors"
            >
              Simpan Penolakan
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-xs text-[#5C5C5C] leading-relaxed">
            Pengajuan akan tetap tersimpan dalam riwayat. Anda dapat langsung menyiapkan pesan
            WhatsApp kepada pendamping setelah ini.
          </p>
          <div>
            <FieldLabel htmlFor="rej-reason" required>
              Alasan / Catatan Penolakan
            </FieldLabel>
            <textarea
              id="rej-reason"
              rows={3}
              className={inputClass}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Contoh: Seluruh kapasitas saat ini penuh hingga tanggal..."
            />
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Data Pengajuan?"
        description={`Pengajuan ${deleteTarget?.referenceNumber} atas nama ${deleteTarget?.patientName} akan dihapus permanen dari prototipe.`}
        confirmLabel="Hapus Pengajuan"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {waState && (
        <WhatsAppModal
          open={Boolean(waState)}
          onClose={() => setWaState(null)}
          recipientName={waState.app.companionName}
          recipientPhone={waState.app.companionPhone}
          primaryLabel="Pendamping"
          secondaryRecipient={{
            label: 'Penyinggah',
            name: waState.app.patientName,
            phone: waState.app.patientPhone,
          }}
          templates={db.whatsappTemplates}
          defaultScenario={waState.scenario}
          variables={{
            companionName: waState.app.companionName,
            patientName: waState.app.patientName,
            referenceNumber: waState.app.referenceNumber,
            arrivalDate: formatDateId(waState.app.requestedArrivalDate),
            note: waState.app.adminNotes || 'Mohon menghubungi kami untuk informasi lebih lanjut.',
            address: `${db.settings.contact.address}, ${db.settings.contact.city}`,
          }}
        />
      )}
    </div>
  );
};
