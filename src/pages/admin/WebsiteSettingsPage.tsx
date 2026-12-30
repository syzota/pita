import React, { useState } from 'react';
import { Save, RotateCcw, Upload } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  ConfirmDialog,
  FieldLabel,
  btnOutlineClass,
  btnPrimaryClass,
  inputClass,
} from '../../components/common/UI';
import { buildGoogleMapsEmbedUrl } from '../../utils/format';

export const WebsiteSettingsPage: React.FC = () => {
  const { db, updateSettings, resetData } = useData();
  const { showToast } = useToast();
  const [contact, setContact] = useState(db.settings.contact);
  const [brand, setBrand] = useState(db.settings.brand);
  const [resetOpen, setResetOpen] = useState(false);

  const handleSave = () => {
    updateSettings({
      ...db.settings,
      contact,
      brand,
    });
    showToast(
      'Pengaturan website disimpan',
      'success',
      'Informasi kontak & warna brand telah diperbarui di seluruh halaman.'
    );
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 512 * 1024) {
      showToast('Ukuran logo disarankan maksimal 512 KB', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBrand((prev) => ({ ...prev, logoDataUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-[#EAE8E6] p-6 space-y-5">
        <div>
          <h2 className="font-serif text-2xl text-[#292A29]">Informasi Kontak & Lokasi</h2>
          <p className="text-xs text-[#737373] mt-0.5">
            Nomor WhatsApp di bawah otomatis digunakan pada tombol konfirmasi formulir pengajuan singgah.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel>Nomor WhatsApp Admin (format 62...)</FieldLabel>
            <input
              className={inputClass}
              value={contact.whatsappNumber}
              onChange={(e) => setContact({ ...contact, whatsappNumber: e.target.value })}
              placeholder="6281200001234"
            />
          </div>
          <div>
            <FieldLabel>Tampilan Nomor WhatsApp</FieldLabel>
            <input
              className={inputClass}
              value={contact.whatsappDisplay}
              onChange={(e) => setContact({ ...contact, whatsappDisplay: e.target.value })}
            />
          </div>
          <div>
            <FieldLabel>Nama Narahubung</FieldLabel>
            <input
              className={inputClass}
              value={contact.contactPersonName}
              onChange={(e) => setContact({ ...contact, contactPersonName: e.target.value })}
            />
          </div>
          <div>
            <FieldLabel>Peran Narahubung</FieldLabel>
            <input
              className={inputClass}
              value={contact.contactPersonRole}
              onChange={(e) => setContact({ ...contact, contactPersonRole: e.target.value })}
            />
          </div>
          <div>
            <FieldLabel>URL Instagram</FieldLabel>
            <input
              className={inputClass}
              value={contact.instagramUrl}
              onChange={(e) => setContact({ ...contact, instagramUrl: e.target.value })}
            />
          </div>
          <div>
            <FieldLabel>URL Facebook</FieldLabel>
            <input
              className={inputClass}
              value={contact.facebookUrl}
              onChange={(e) => setContact({ ...contact, facebookUrl: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel>Alamat Lengkap</FieldLabel>
            <input
              className={inputClass}
              value={contact.address}
              onChange={(e) => setContact({ ...contact, address: e.target.value })}
            />
          </div>
          <div>
            <FieldLabel>Kota / Provinsi</FieldLabel>
            <input
              className={inputClass}
              value={contact.city}
              onChange={(e) => setContact({ ...contact, city: e.target.value })}
            />
          </div>
          <div>
            <FieldLabel>Jam Layanan</FieldLabel>
            <input
              className={inputClass}
              value={contact.operatingHours}
              onChange={(e) => setContact({ ...contact, operatingHours: e.target.value })}
            />
          </div>
          <div>
            <FieldLabel>URL Google Maps</FieldLabel>
            <input
              className={inputClass}
              value={contact.mapsUrl}
              onChange={(e) => setContact({ ...contact, mapsUrl: e.target.value })}
              placeholder="https://www.google.com/maps/place/..."
            />
            <p className="text-[11px] text-[#737373] mt-1">
              Tempel link penuh Google Maps (atau link embed). Jika memakai short link (maps.app.goo.gl), isi kolom kata kunci peta di samping.
            </p>
          </div>
          <div>
            <FieldLabel>Kata Kunci Peta Preview (Opsional)</FieldLabel>
            <input
              className={inputClass}
              value={contact.mapsEmbedQuery || ''}
              onChange={(e) => setContact({ ...contact, mapsEmbedQuery: e.target.value })}
              placeholder="Contoh: Jl. Kemanusiaan No. 18, Samarinda"
            />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel>Pratinjau Google Maps (Tampilan di Beranda)</FieldLabel>
            <div className="h-44 w-full rounded-2xl overflow-hidden border border-[#EAE8E6] bg-[#FAF7FD]">
              <iframe
                title="Pratinjau Google Maps"
                src={buildGoogleMapsEmbedUrl(
                  contact.mapsUrl,
                  contact.mapsEmbedQuery || `${contact.address}, ${contact.city}`
                )}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
          <div>
            <FieldLabel>Nama Kredit Developer (Footer)</FieldLabel>
            <input
              className={inputClass}
              value={contact.developerName}
              onChange={(e) => setContact({ ...contact, developerName: e.target.value })}
              placeholder="Tim Developer PITA"
            />
          </div>
          <div>
            <FieldLabel>Nomor WhatsApp Developer (format 62...)</FieldLabel>
            <input
              className={inputClass}
              value={contact.developerWhatsappNumber}
              onChange={(e) =>
                setContact({ ...contact, developerWhatsappNumber: e.target.value })
              }
              placeholder="6281200009999"
            />
          </div>
        </div>
      </div>

      {/* Brand Config */}
      <div className="bg-white rounded-2xl border border-[#EAE8E6] p-6 space-y-5">
        <div>
          <h2 className="font-serif text-2xl text-[#292A29]">Konfigurasi Identitas Brand</h2>
          <p className="text-xs text-[#737373] mt-0.5">
            Default menggunakan palet Lavender Fields (#8D67B1 & #5D8B68).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {([
            ['primaryColor', 'Warna Utama (Purple)'],
            ['secondaryColor', 'Warna Sekunder (Sage)'],
            ['accentLavender', 'Aksen Lavender Light'],
            ['accentSage', 'Aksen Sage Light'],
          ] as const).map(([key, label]) => (
            <div key={key}>
              <FieldLabel>{label}</FieldLabel>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={brand[key]}
                  onChange={(e) => setBrand({ ...brand, [key]: e.target.value })}
                  className="w-11 h-10 rounded-lg border border-[#EAE8E6] cursor-pointer p-0.5 bg-white"
                />
                <input
                  className={inputClass}
                  value={brand[key]}
                  onChange={(e) => setBrand({ ...brand, [key]: e.target.value })}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <label className={`${btnOutlineClass} cursor-pointer`}>
            <Upload className="w-4 h-4" />
            Unggah Logo Kustom
            <input type="file" accept="image/*" onChange={handleLogoUpload} className="sr-only" />
          </label>
          {brand.logoDataUrl && (
            <button
              type="button"
              onClick={() => setBrand({ ...brand, logoDataUrl: undefined })}
              className="text-xs font-medium text-rose-600 hover:underline cursor-pointer"
            >
              Kembalikan Logo Vektor PITA
            </button>
          )}
        </div>

        <div className="pt-3 border-t border-[#EFECE7] flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={handleSave} className={btnPrimaryClass}>
            <Save className="w-4 h-4" />
            Simpan Pengaturan Website
          </button>

          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#737373] hover:text-rose-600 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Data ke Pengaturan Awal
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={resetOpen}
        title="Reset Seluruh Data ke Pengaturan Awal?"
        description="Semua perubahan lokal (pengajuan baru, transaksi, berita, dan pengaturan) akan dikembalikan ke data awal."
        confirmLabel="Reset Data"
        onConfirm={() => {
          resetData();
          setResetOpen(false);
          showToast('Data dikembalikan ke awal', 'info');
        }}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
};
