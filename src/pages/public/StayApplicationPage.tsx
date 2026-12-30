import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  Info,
  MessageCircle,
  ShieldCheck,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  FieldLabel,
  Modal,
  btnOutlineClass,
  btnPrimaryClass,
  btnSageClass,
  inputClass,
} from '../../components/common/UI';
import {
  buildWhatsAppUrl,
  formatAgeLabel,
  formatDateId,
  formatFileSize,
  isRestrictedSamarinda,
  validateIndonesianPhone,
} from '../../utils/format';
import { StickerTag, WavyLine } from '../../components/common/PlayfulAccents';
import { StayApplication, UploadedDocMeta } from '../../types';

const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_FILES = 3;

const ORIGIN_CITY_OPTIONS = [
  'Balikpapan',
  'Bontang',
  'Kutai Kartanegara',
  'Kutai Timur',
  'Kutai Barat',
  'Berau',
  'Paser',
  'Penajam Paser Utara',
  'Mahakam Ulu',
  '__LAINNYA__',
];

interface FormState {
  patientName: string;
  patientDob: string;
  diagnosis: string;
  patientPhone: string;
  originCitySelect: string;
  originCityCustom: string;
  companionName: string;
  companionPhone: string;
  requestedArrivalDate: string;
  expectedDuration: string;
  additionalInfo: string;
  supportingDocNotes: string;
}

const INITIAL_FORM: FormState = {
  patientName: '',
  patientDob: '',
  diagnosis: '',
  patientPhone: '',
  originCitySelect: '',
  originCityCustom: '',
  companionName: '',
  companionPhone: '',
  requestedArrivalDate: '',
  expectedDuration: '',
  additionalInfo: '',
  supportingDocNotes: '',
};

export const StayApplicationPage: React.FC = () => {
  const { db, submitApplication } = useData();
  const { showToast } = useToast();
  const { organization } = db;

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [docs, setDocs] = useState<UploadedDocMeta[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submittedApp, setSubmittedApp] = useState<StayApplication | null>(null);
  const [rulesOpen, setRulesOpen] = useState(true);

  const resolvedOriginCity =
    form.originCitySelect === '__LAINNYA__'
      ? form.originCityCustom.trim()
      : form.originCitySelect;

  const handleChange = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field === 'originCityCustom') {
      if (isRestrictedSamarinda(value)) {
        setErrors((prev) => ({
          ...prev,
          originCity:
            'Maaf, layanan rumah singgah tidak diperuntukkan bagi pasien berdomisili dari Kota Samarinda.',
        }));
      } else {
        setErrors((prev) => ({ ...prev, originCity: undefined }));
      }
      return;
    }
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (field === 'originCitySelect' && errors.originCity) {
      setErrors((prev) => ({ ...prev, originCity: undefined }));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    e.target.value = '';
    if (selectedFiles.length === 0) return;

    if (docs.length + selectedFiles.length > MAX_FILES) {
      setErrors((prev) => ({
        ...prev,
        doc: `Maksimal ${MAX_FILES} dokumen pendukung yang dapat diunggah.`,
      }));
      return;
    }

    for (const file of selectedFiles) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setErrors((prev) => ({
          ...prev,
          doc: 'Format file harus berupa PDF, JPG, PNG, atau WEBP.',
        }));
        return;
      }
      if (file.size > MAX_SIZE_BYTES) {
        setErrors((prev) => ({
          ...prev,
          doc: `Ukuran file "${file.name}" melebihi batas maksimal 5 MB.`,
        }));
        return;
      }
    }

    setErrors((prev) => ({ ...prev, doc: undefined }));
    setUploadProgress(25);
    window.setTimeout(() => setUploadProgress(75), 140);
    window.setTimeout(() => setUploadProgress(100), 300);

    selectedFiles.forEach((file) => {
      const addMeta = (previewDataUrl?: string) => {
        setDocs((prev) => {
          if (prev.length >= MAX_FILES) return prev;
          return [
            ...prev,
            {
              fileName: file.name,
              fileType: file.type,
              fileSize: file.size,
              uploadedAt: new Date().toISOString(),
              previewDataUrl,
            },
          ];
        });
      };

      if (file.type.startsWith('image/') && file.size <= 300 * 1024) {
        const reader = new FileReader();
        reader.onload = () => addMeta(typeof reader.result === 'string' ? reader.result : undefined);
        reader.readAsDataURL(file);
      } else {
        addMeta(undefined);
      }
    });
  };

  const removeDocAt = (idx: number) => {
    setDocs((prev) => prev.filter((_, i) => i !== idx));
    setErrors((prev) => ({ ...prev, doc: undefined }));
  };

  const validate = (): boolean => {
    const next: Partial<Record<string, string>> = {};
    if (!form.patientName.trim()) next.patientName = 'Nama lengkap pasien wajib diisi.';
    if (!form.patientDob) next.patientDob = 'Tanggal lahir pasien wajib dipilih.';
    if (!form.diagnosis.trim()) next.diagnosis = 'Diagnosis atau jenis penyakit wajib diisi.';
    if (!form.patientPhone.trim()) {
      next.patientPhone = 'Nomor HP/WhatsApp pasien wajib diisi.';
    } else if (!validateIndonesianPhone(form.patientPhone)) {
      next.patientPhone = 'Masukkan nomor telepon Indonesia yang valid (9–15 digit).';
    }

    if (!form.originCitySelect) {
      next.originCity = 'Pilih kota atau daerah asal pasien.';
    } else if (form.originCitySelect === '__LAINNYA__' && !form.originCityCustom.trim()) {
      next.originCity = 'Ketikkan nama kota/kabupaten asal pasien.';
    } else if (isRestrictedSamarinda(resolvedOriginCity)) {
      next.originCity =
        'Maaf, layanan rumah singgah tidak diperuntukkan bagi pasien berdomisili dari Kota Samarinda.';
    }

    if (!form.companionName.trim()) next.companionName = 'Nama lengkap pendamping wajib diisi.';
    if (!form.companionPhone.trim()) {
      next.companionPhone = 'Nomor WhatsApp pendamping wajib diisi.';
    } else if (!validateIndonesianPhone(form.companionPhone)) {
      next.companionPhone = 'Masukkan nomor WhatsApp pendamping yang valid (9–15 digit).';
    }
    if (!form.requestedArrivalDate) {
      next.requestedArrivalDate = 'Rencana tanggal kedatangan wajib dipilih.';
    }
    if (!form.expectedDuration.trim()) {
      next.expectedDuration = 'Perkiraan lama singgah wajib diisi.';
    }
    if (docs.length === 0) {
      next.doc = 'Mohon lampirkan minimal 1 dokumen pendukung (maksimal 3 file).';
    } else if (docs.length > MAX_FILES) {
      next.doc = `Maksimal ${MAX_FILES} file dokumen pendukung.`;
    }
    if (!form.supportingDocNotes.trim()) {
      next.supportingDocNotes = 'Mohon tuliskan keterangan singkat mengenai dokumen yang dilampirkan.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleOpenConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      showToast('Mohon lengkapi atau perbaiki kolom formulir', 'error');
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmSubmit = () => {
    const created = submitApplication({
      patientName: form.patientName.trim(),
      patientDob: form.patientDob,
      diagnosis: form.diagnosis.trim(),
      patientPhone: form.patientPhone.trim(),
      originCity: resolvedOriginCity,
      companionName: form.companionName.trim(),
      companionPhone: form.companionPhone.trim(),
      requestedArrivalDate: form.requestedArrivalDate,
      expectedDuration: form.expectedDuration.trim(),
      additionalInfo: form.additionalInfo.trim(),
      supportingDocs: docs,
      supportingDocNotes: form.supportingDocNotes.trim(),
    });
    setConfirmOpen(false);
    setSubmittedApp(created);
    showToast(
      'Pengajuan singgah berhasil disimpan',
      'success',
      `Nomor referensi Anda: ${created.referenceNumber}`
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const waMessage = submittedApp
    ? `Halo Admin *PITA – Rumah Singgah Kanker Etam*,\n\nSaya telah mengajukan permohonan singgah melalui website dengan detail berikut:\n\n• No. Referensi: *${submittedApp.referenceNumber}*\n• Nama Pasien: ${submittedApp.patientName} (${formatAgeLabel(submittedApp.patientDob)})\n• Diagnosis: ${submittedApp.diagnosis}\n• Kota Asal: ${submittedApp.originCity}\n• Nama Pendamping: ${submittedApp.companionName}\n• No. WA Pendamping: ${submittedApp.companionPhone}\n• Rencana Datang: ${formatDateId(submittedApp.requestedArrivalDate)}\n• Perkiraan Durasi: ${submittedApp.expectedDuration}\n• Jumlah Dokumen: ${submittedApp.supportingDocs.length} file (${submittedApp.supportingDocNotes})\n\nMohon informasi verifikasi lebih lanjut. Terima kasih.`
    : '';

  const waUrl = buildWhatsAppUrl(db.settings.contact.whatsappNumber, waMessage);

  if (submittedApp) {
    return (
      <section className="py-14 lg:py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="sticker-card rounded-[32px] p-8 sm:p-10 space-y-6">
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-[#EDF4E9] text-[#5D8B68] flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#5D8B68]">
                Status: {submittedApp.status}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl text-[#292A29]">
                Pengajuan Singgah Berhasil Dikirim
              </h1>
              <p className="text-sm sm:text-base text-[#525252] max-w-xl leading-relaxed">
                Terima kasih, <strong>{submittedApp.companionName}</strong>. Data pengajuan telah
                tersimpan dan diteruskan ke halaman <em>Pengajuan Singgah</em> di Dashboard Admin.
              </p>
            </div>

            <div className="rounded-2xl bg-[#F6F0FA] border-2 border-[#E4D5F0] p-5 text-center">
              <p className="text-xs font-bold text-[#6F4D91] uppercase tracking-wider">
                Nomor Referensi Pengajuan
              </p>
              <p className="font-display text-3xl text-[#292A29] mt-1 tracking-wide select-all">
                {submittedApp.referenceNumber}
              </p>
            </div>

            <div className="rounded-2xl bg-[#FAF9F7] border border-[#EAE8E6] p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-[#737373]">Nama Pasien & Usia</p>
                <p className="font-semibold text-[#292A29]">
                  {submittedApp.patientName} ({formatAgeLabel(submittedApp.patientDob)})
                </p>
              </div>
              <div>
                <p className="text-xs text-[#737373]">Kota Asal</p>
                <p className="font-semibold text-[#292A29]">{submittedApp.originCity}</p>
              </div>
              <div>
                <p className="text-xs text-[#737373]">Rencana Kedatangan</p>
                <p className="font-semibold text-[#292A29]">
                  {formatDateId(submittedApp.requestedArrivalDate)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#737373]">Dokumen Terlampir</p>
                <p className="font-semibold text-[#292A29]">
                  {submittedApp.supportingDocs.length} file
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#EDF4E9] border-2 border-[#C2D8B6] p-5 space-y-3">
              <p className="text-sm font-bold text-[#28422E]">
                Langkah Selanjutnya: Konfirmasi via WhatsApp
              </p>
              <p className="text-xs text-[#3F4D40] leading-relaxed">
                Tekan tombol di bawah untuk membuka WhatsApp dengan ringkasan pengajuan yang sudah
                terisi otomatis, lalu konfirmasi pengiriman di WhatsApp.
              </p>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${btnSageClass} w-full py-3`}
              >
                <MessageCircle className="w-4 h-4" />
                Kirim Konfirmasi ke WhatsApp Admin
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-[#EFEAF5]">
              <Link to="/" className={btnOutlineClass}>
                Kembali ke Beranda
              </Link>
              <button
                type="button"
                onClick={() => {
                  setSubmittedApp(null);
                  setForm(INITIAL_FORM);
                  setDocs([]);
                  setUploadProgress(0);
                }}
                className="text-sm font-bold text-[#8D67B1] hover:underline cursor-pointer"
              >
                Buat pengajuan baru lainnya
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div>
      <section className="py-10 lg:py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-pastel-hero text-white rounded-[36px] border-2 border-white shadow-[0_14px_36px_-14px_rgba(141,103,177,0.35)] p-7 sm:p-10">
            <StickerTag tone="lime" tilt="left" className="mb-3">
              Formulir Pendaftaran
            </StickerTag>
            <h1 className="font-display text-3xl sm:text-5xl text-white leading-tight">
              Ajukan Singgah Sementara
            </h1>
            <WavyLine color="#B7D38A" className="mt-3" />
            <p className="text-base text-white/90 mt-3 leading-relaxed max-w-2xl">
              Silakan isi data dengan tenang dan lengkap. Layanan ini dikhususkan bagi pasien dan
              pendamping dari <strong>luar Kota Samarinda</strong>.
            </p>
          </div>

          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <div className="flex items-start gap-2.5 rounded-2xl bg-[#EDF4E9] border-2 border-[#C2D8B6] px-4 py-3 text-xs text-[#28422E] flex-1">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#5D8B68]" />
              <span>
                Data pengajuan dilindungi dan hanya dapat diakses oleh admin rumah singgah.
              </span>
            </div>
          </div>

          {/* Persyaratan & Tata Tertib Bersama (ditampilkan langsung saat isi formulir) */}
          <div className="mt-5 sticker-card rounded-[28px] overflow-hidden">
            <button
              type="button"
              onClick={() => setRulesOpen((p) => !p)}
              className="w-full px-6 py-4 bg-[#FAF7FD] border-b border-[#EFEAF5] flex items-center justify-between text-left cursor-pointer"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#8D67B1]">
                  Harap Dibaca Sebelum Mengisi
                </p>
                <h2 className="font-display text-lg sm:text-xl text-[#292A29]">
                  Persyaratan & Tata Tertib Bersama Rumah Singgah
                </h2>
              </div>
              {rulesOpen ? (
                <ChevronUp className="w-5 h-5 text-[#6F4D91]" />
              ) : (
                <ChevronDown className="w-5 h-5 text-[#6F4D91]" />
              )}
            </button>
            {rulesOpen && (
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div className="space-y-2.5">
                  <h3 className="font-display text-base text-[#5D8B68]">Persyaratan Singgah</h3>
                  <ul className="space-y-2">
                    {organization.stayRequirements.map((req, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-[#3E3E3E] leading-relaxed">
                        <CheckCircle2 className="w-4 h-4 text-[#5D8B68] shrink-0 mt-0.5" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-2.5">
                  <h3 className="font-display text-base text-[#8D67B1]">Tata Tertib Bersama</h3>
                  <ul className="space-y-2">
                    {organization.stayRules.map((rule, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-[#3E3E3E] leading-relaxed">
                        <AlertCircle className="w-4 h-4 text-[#8D67B1] shrink-0 mt-0.5" />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <form onSubmit={handleOpenConfirm} noValidate className="space-y-7">
            {/* Bagian 1: Pasien */}
            <div className="sticker-card rounded-[32px] p-6 sm:p-8 space-y-5">
              <div className="border-b border-[#EFEAF5] pb-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5D8B68]">
                  Bagian 1 dari 4
                </p>
                <h2 className="font-display text-2xl text-[#292A29] mt-0.5">Informasi Pasien</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="sm:col-span-2">
                  <FieldLabel htmlFor="patientName" required>
                    Nama Lengkap Pasien
                  </FieldLabel>
                  <input
                    id="patientName"
                    type="text"
                    value={form.patientName}
                    onChange={(e) => handleChange('patientName', e.target.value)}
                    placeholder="Contoh: Ibu Rahma"
                    className={inputClass}
                  />
                  {errors.patientName && (
                    <p className="text-xs text-rose-600 mt-1">{errors.patientName}</p>
                  )}
                </div>

                <div>
                  <FieldLabel htmlFor="patientDob" required>
                    Tanggal Lahir Pasien
                  </FieldLabel>
                  <input
                    id="patientDob"
                    type="date"
                    value={form.patientDob}
                    onChange={(e) => handleChange('patientDob', e.target.value)}
                    className={inputClass}
                  />
                  {form.patientDob && (
                    <p className="text-xs font-semibold text-[#5D8B68] mt-1.5">
                      Usia otomatis: {formatAgeLabel(form.patientDob)}
                    </p>
                  )}
                  {errors.patientDob && (
                    <p className="text-xs text-rose-600 mt-1">{errors.patientDob}</p>
                  )}
                </div>

                <div>
                  <FieldLabel htmlFor="originCitySelect" required>
                    Kota / Daerah Asal (Khusus Luar Samarinda)
                  </FieldLabel>
                  <select
                    id="originCitySelect"
                    value={form.originCitySelect}
                    onChange={(e) => handleChange('originCitySelect', e.target.value)}
                    className={inputClass}
                  >
                    <option value="">-- Pilih kota / kabupaten asal --</option>
                    {ORIGIN_CITY_OPTIONS.map((city) => (
                      <option key={city} value={city}>
                        {city === '__LAINNYA__' ? 'Kota / Kabupaten Lainnya (Ketik Manual)' : city}
                      </option>
                    ))}
                  </select>
                  {form.originCitySelect === '__LAINNYA__' && (
                    <input
                      type="text"
                      value={form.originCityCustom}
                      onChange={(e) => handleChange('originCityCustom', e.target.value)}
                      placeholder="Ketik kota/kabupaten asal (bukan Samarinda)"
                      className={`${inputClass} mt-2.5`}
                      aria-label="Ketik nama kota asal lainnya"
                    />
                  )}
                  {errors.originCity && (
                    <p
                      role="alert"
                      className="text-xs font-semibold text-rose-600 mt-1.5 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2"
                    >
                      {errors.originCity}
                    </p>
                  )}
                </div>

                <div>
                  <FieldLabel htmlFor="diagnosis" required>
                    Penyakit / Diagnosis
                  </FieldLabel>
                  <input
                    id="diagnosis"
                    type="text"
                    value={form.diagnosis}
                    onChange={(e) => handleChange('diagnosis', e.target.value)}
                    placeholder="Contoh: Kontrol rutin / Terapi lanjutan"
                    className={inputClass}
                  />
                  {errors.diagnosis && (
                    <p className="text-xs text-rose-600 mt-1">{errors.diagnosis}</p>
                  )}
                </div>

                <div>
                  <FieldLabel htmlFor="patientPhone" required>
                    Nomor Telepon / WhatsApp Pasien
                  </FieldLabel>
                  <input
                    id="patientPhone"
                    type="tel"
                    value={form.patientPhone}
                    onChange={(e) => handleChange('patientPhone', e.target.value)}
                    placeholder="Contoh: 081234567890"
                    className={inputClass}
                  />
                  {errors.patientPhone && (
                    <p className="text-xs text-rose-600 mt-1">{errors.patientPhone}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Bagian 2: Pendamping */}
            <div className="sticker-card rounded-[32px] p-6 sm:p-8 space-y-5">
              <div className="border-b border-[#EFEAF5] pb-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5D8B68]">
                  Bagian 2 dari 4
                </p>
                <h2 className="font-display text-2xl text-[#292A29] mt-0.5">
                  Informasi Keluarga Pendamping
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <FieldLabel htmlFor="companionName" required>
                    Nama Lengkap Pendamping
                  </FieldLabel>
                  <input
                    id="companionName"
                    type="text"
                    value={form.companionName}
                    onChange={(e) => handleChange('companionName', e.target.value)}
                    placeholder="Contoh: Bapak Arif"
                    className={inputClass}
                  />
                  {errors.companionName && (
                    <p className="text-xs text-rose-600 mt-1">{errors.companionName}</p>
                  )}
                </div>

                <div>
                  <FieldLabel htmlFor="companionPhone" required>
                    Nomor WhatsApp Pendamping
                  </FieldLabel>
                  <input
                    id="companionPhone"
                    type="tel"
                    value={form.companionPhone}
                    onChange={(e) => handleChange('companionPhone', e.target.value)}
                    placeholder="Contoh: 081234567891"
                    className={inputClass}
                  />
                  {errors.companionPhone && (
                    <p className="text-xs text-rose-600 mt-1">{errors.companionPhone}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Bagian 3: Rencana Singgah */}
            <div className="sticker-card rounded-[32px] p-6 sm:p-8 space-y-5">
              <div className="border-b border-[#EFEAF5] pb-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5D8B68]">
                  Bagian 3 dari 4
                </p>
                <h2 className="font-display text-2xl text-[#292A29] mt-0.5">Rencana Singgah</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <FieldLabel htmlFor="requestedArrivalDate" required>
                    Rencana Tanggal Kedatangan
                  </FieldLabel>
                  <input
                    id="requestedArrivalDate"
                    type="date"
                    value={form.requestedArrivalDate}
                    onChange={(e) => handleChange('requestedArrivalDate', e.target.value)}
                    className={inputClass}
                  />
                  {errors.requestedArrivalDate && (
                    <p className="text-xs text-rose-600 mt-1">{errors.requestedArrivalDate}</p>
                  )}
                </div>

                <div>
                  <FieldLabel htmlFor="expectedDuration" required>
                    Perkiraan Lama Singgah
                  </FieldLabel>
                  <input
                    id="expectedDuration"
                    type="text"
                    value={form.expectedDuration}
                    onChange={(e) => handleChange('expectedDuration', e.target.value)}
                    placeholder="Contoh: 5 hari / 2 minggu"
                    className={inputClass}
                  />
                  {errors.expectedDuration && (
                    <p className="text-xs text-rose-600 mt-1">{errors.expectedDuration}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <FieldLabel htmlFor="additionalInfo">
                    Catatan atau Kebutuhan Khusus (Opsional)
                  </FieldLabel>
                  <textarea
                    id="additionalInfo"
                    rows={3}
                    value={form.additionalInfo}
                    onChange={(e) => handleChange('additionalInfo', e.target.value)}
                    placeholder="Contoh: Pasien membutuhkan akses kursi roda / lantai dasar."
                    className={`${inputClass} resize-y`}
                  />
                </div>
              </div>
            </div>

            {/* Bagian 4: Dokumen Pendukung (Maksimal 3 File + Keterangan) */}
            <div className="sticker-card rounded-[32px] p-6 sm:p-8 space-y-5">
              <div className="border-b border-[#EFEAF5] pb-4 flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#5D8B68]">
                    Bagian 4 dari 4
                  </p>
                  <h2 className="font-display text-2xl text-[#292A29] mt-0.5">
                    Dokumen Pendukung (Maks. {MAX_FILES} File)
                  </h2>
                  <p className="text-xs text-[#737373] mt-1">
                    Surat rujukan, jadwal kontrol, atau kartu identitas. Format: PDF, JPG, PNG, WEBP (maks. 5 MB/file).
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#EAD6FF] text-[#5B3D78] text-xs font-bold shrink-0">
                  {docs.length} / {MAX_FILES} File
                </span>
              </div>

              {docs.length < MAX_FILES && (
                <label
                  htmlFor="supporting-doc-input"
                  className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D7B6F5] hover:border-[#8D67B1] bg-[#FAF7FD] px-6 py-8 text-center cursor-pointer transition-colors"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#EAD6FF] text-[#6F4D91] flex items-center justify-center mb-2.5">
                    <UploadCloud className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-[#292A29]">
                    Klik untuk menambah dokumen pendukung ({MAX_FILES - docs.length} slot tersisa)
                  </p>
                  <p className="text-xs text-[#737373] mt-1">
                    Bisa pilih hingga {MAX_FILES} file sekaligus • Maks. 5 MB per file
                  </p>
                  <input
                    id="supporting-doc-input"
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    onChange={handleFileSelect}
                    className="sr-only"
                  />
                </label>
              )}

              {docs.length > 0 && (
                <div className="space-y-2.5">
                  {docs.map((doc, idx) => (
                    <div
                      key={`${doc.fileName}-${idx}`}
                      className="rounded-2xl border-2 border-[#C2D8B6] bg-[#EDF4E9] px-4 py-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="p-2 rounded-xl bg-white text-[#5D8B68] shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#292A29] truncate">
                            {idx + 1}. {doc.fileName}
                          </p>
                          <p className="text-xs text-[#3F4D40]">
                            {formatFileSize(doc.fileSize)} • Siap dikirim
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeDocAt(idx)}
                        className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
                        aria-label={`Hapus ${doc.fileName}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  {uploadProgress > 0 && uploadProgress <= 100 && (
                    <div className="w-full h-1.5 bg-[#EDF4E9] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#5D8B68] transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  )}
                </div>
              )}

              {errors.doc && <p className="text-xs font-semibold text-rose-600">{errors.doc}</p>}

              <div>
                <FieldLabel htmlFor="supportingDocNotes" required>
                  Keterangan Dokumen Pendukung
                </FieldLabel>
                <textarea
                  id="supportingDocNotes"
                  rows={2}
                  value={form.supportingDocNotes}
                  onChange={(e) => handleChange('supportingDocNotes', e.target.value)}
                  placeholder="Contoh: Lampiran 1 surat rujukan RS daerah, Lampiran 2 jadwal kontrol poli."
                  className={inputClass}
                />
                {errors.supportingDocNotes && (
                  <p className="text-xs text-rose-600 mt-1">{errors.supportingDocNotes}</p>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2">
              <p className="text-xs text-[#737373] max-w-md leading-relaxed">
                Setelah menekan tombol kirim, Anda dapat meninjau kembali ringkasan data sebelum
                disimpan.
              </p>
              <button
                type="submit"
                className={`${btnPrimaryClass} px-8 py-3.5 text-[15px] shrink-0`}
              >
                Tinjau & Kirim Pengajuan
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Pre-submission Confirmation */}
      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Konfirmasi Data Pengajuan"
        subtitle="Pastikan informasi berikut sudah benar sebelum mengirim."
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setConfirmOpen(false)} className={btnOutlineClass}>
              Periksa Kembali
            </button>
            <button type="button" onClick={handleConfirmSubmit} className={btnSageClass}>
              <CheckCircle2 className="w-4 h-4" />
              Ya, Kirim Pengajuan
            </button>
          </>
        }
      >
        <div className="space-y-4 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 rounded-2xl bg-[#FAF9F7] border border-[#EAE8E6] p-4">
            <div>
              <p className="text-xs text-[#737373]">Nama Pasien & Usia</p>
              <p className="font-semibold text-[#292A29]">
                {form.patientName} ({formatAgeLabel(form.patientDob)})
              </p>
            </div>
            <div>
              <p className="text-xs text-[#737373]">Diagnosis</p>
              <p className="font-semibold text-[#292A29]">{form.diagnosis}</p>
            </div>
            <div>
              <p className="text-xs text-[#737373]">Kota Asal</p>
              <p className="font-medium text-[#292A29]">{resolvedOriginCity}</p>
            </div>
            <div>
              <p className="text-xs text-[#737373]">WA Pasien</p>
              <p className="font-medium text-[#292A29]">{form.patientPhone}</p>
            </div>
            <div>
              <p className="text-xs text-[#737373]">Nama Pendamping</p>
              <p className="font-semibold text-[#292A29]">{form.companionName}</p>
            </div>
            <div>
              <p className="text-xs text-[#737373]">WA Pendamping</p>
              <p className="font-medium text-[#292A29]">{form.companionPhone}</p>
            </div>
            <div>
              <p className="text-xs text-[#737373]">Rencana Kedatangan</p>
              <p className="font-medium text-[#292A29]">
                {formatDateId(form.requestedArrivalDate)} ({form.expectedDuration})
              </p>
            </div>
            <div>
              <p className="text-xs text-[#737373]">Dokumen Lampiran ({docs.length} file)</p>
              <p className="font-medium text-[#292A29] truncate">
                {docs.map((d) => d.fileName).join(', ')}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs text-[#737373]">Keterangan Dokumen</p>
              <p className="font-medium text-[#292A29]">{form.supportingDocNotes}</p>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
