import React, { useState } from 'react';
import {
  Save,
  ArrowUp,
  ArrowDown,
  Star,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  RotateCcw,
  Upload,
  LayoutTemplate,
  Building2,
  ChevronRight,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  FieldLabel,
  ImageWithFallback,
  btnOutlineClass,
  btnPrimaryClass,
  inputClass,
} from '../../components/common/UI';
import { SEED_DATABASE } from '../../data/seedData';
import { generateId } from '../../utils/format';
import { HomepageSettings } from '../../types';

const DEFAULT_ORDER: HomepageSettings['sectionOrder'] =
  SEED_DATABASE.settings.homepage.sectionOrder;

const SECTION_LABELS: Record<HomepageSettings['sectionOrder'][number], string> = {
  programs: 'Program & Fasilitas',
  needs: 'Kebutuhan Mendesak',
  news: 'Berita & Pengumuman Terbaru',
  stories: 'Kisah Survivor',
  donation: 'Ringkasan Transparansi Donasi',
  contact: 'Kontak & Lokasi',
};

const VISIBILITY_KEY: Record<HomepageSettings['sectionOrder'][number], keyof HomepageSettings> = {
  programs: 'showPrograms',
  needs: 'showNeeds',
  news: 'showNews',
  stories: 'showStories',
  donation: 'showDonationPreview',
  contact: 'showContact',
};

export const ContentCmsPage: React.FC = () => {
  const {
    db,
    updateOrganization,
    updateSettings,
    toggleNewsFeatured,
    toggleStoryFeatured,
    toggleNeedFeatured,
  } = useData();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'homepage' | 'org' | 'featured'>('homepage');
  const [orgDraft, setOrgDraft] = useState(db.organization);
  const [hpDraft, setHpDraft] = useState(db.settings.homepage);

  const readImageAsDataUrl = (file: File, onLoaded: (url: string) => void) => {
    if (file.size > 1024 * 1024) {
      showToast('Ukuran gambar disarankan di bawah 1 MB', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result);
        showToast('Gambar berhasil diunggah', 'success');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveOrg = () => {
    const founder = (orgDraft.founders && orgDraft.founders[0]) || SEED_DATABASE.organization.founders[0];
    const cleanedOrg = {
      ...orgDraft,
      founders: [founder],
      programs: (orgDraft.programs || []).filter((p) => p.title.trim() || p.summary.trim()),
      facilities: (orgDraft.facilities || []).filter(
        (fac) => fac.title.trim() || fac.description?.trim()
      ),
      mission: orgDraft.mission.filter((m) => m.trim()),
      objectives: orgDraft.objectives.filter((o) => o.trim()),
      stayRequirements: orgDraft.stayRequirements.filter((r) => r.trim()),
      stayRules: orgDraft.stayRules.filter((r) => r.trim()),
    };
    setOrgDraft(cleanedOrg);
    updateOrganization(cleanedOrg);
    showToast('Profil organisasi disimpan', 'success', 'Perubahan langsung tampil di website publik.');
  };

  const handleSaveHomepage = () => {
    updateSettings({ ...db.settings, homepage: hpDraft });
    showToast('Pengaturan Beranda disimpan', 'success', 'Urutan dan konten Beranda diperbarui.');
  };

  const handleSaveOrder = () => {
    updateSettings({ ...db.settings, homepage: hpDraft });
    showToast(
      'Urutan & tampilan bagian disimpan',
      'success',
      'Susunan halaman Beranda telah diperbarui.'
    );
  };

  const orderItems = hpDraft.sectionOrder.filter((k) => k in SECTION_LABELS);
  const savedOrderItems = db.settings.homepage.sectionOrder.filter((k) => k in SECTION_LABELS);
  const isOrderDirty =
    JSON.stringify(orderItems) !== JSON.stringify(savedOrderItems) ||
    orderItems.some((k) => {
      const vKey = VISIBILITY_KEY[k];
      return hpDraft[vKey] !== db.settings.homepage[vKey];
    });

  const handleResetOrder = () => {
    if (isOrderDirty) {
      setHpDraft((prev) => ({
        ...prev,
        sectionOrder: savedOrderItems,
        showPrograms: db.settings.homepage.showPrograms,
        showNeeds: db.settings.homepage.showNeeds,
        showNews: db.settings.homepage.showNews,
        showStories: db.settings.homepage.showStories,
        showDonationPreview: db.settings.homepage.showDonationPreview,
        showContact: db.settings.homepage.showContact,
      }));
      showToast('Perubahan dibatalkan', 'info', 'Urutan dikembalikan ke posisi tersimpan terakhir.');
      return;
    }

    setHpDraft((prev) => ({
      ...prev,
      sectionOrder: DEFAULT_ORDER,
      showPrograms: true,
      showNeeds: true,
      showNews: true,
      showStories: true,
      showDonationPreview: true,
      showContact: true,
    }));
    showToast(
      'Urutan default dimuat',
      'info',
      'Klik "Simpan Perubahan" untuk menerapkan urutan bawaan ke Beranda.'
    );
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const next = [...orderItems];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setHpDraft({ ...hpDraft, sectionOrder: next });
  };

  const toggleSection = (key: HomepageSettings['sectionOrder'][number]) => {
    const vKey = VISIBILITY_KEY[key];
    setHpDraft({ ...hpDraft, [vKey]: !hpDraft[vKey] });
  };

  const updateListItem = (
    field: 'mission' | 'objectives' | 'stayRequirements' | 'stayRules',
    idx: number,
    val: string
  ) => {
    const next = [...orgDraft[field]];
    next[idx] = val;
    setOrgDraft({ ...orgDraft, [field]: next });
  };

  const addListItem = (field: 'mission' | 'objectives' | 'stayRequirements' | 'stayRules') => {
    setOrgDraft({ ...orgDraft, [field]: ['', ...orgDraft[field]] });
  };

  const removeListItem = (
    field: 'mission' | 'objectives' | 'stayRequirements' | 'stayRules',
    idx: number
  ) => {
    setOrgDraft({
      ...orgDraft,
      [field]: orgDraft[field].filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="space-y-6">
      <div className="sticker-card rounded-[26px] p-3.5 sm:p-4 space-y-2.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#737373] px-1">
          Pilih Menu Manajemen Konten
        </p>
        <div role="tablist" aria-label="Menu Manajemen Konten" className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {(
            [
              {
                id: 'homepage',
                label: 'Hero & Tata Letak Beranda',
                desc: 'Headline, foto hero & urutan seksi',
                icon: LayoutTemplate,
              },
              {
                id: 'org',
                label: 'Profil, Program & Fasilitas',
                desc: 'Visi, misi, pendiri, layanan & syarat',
                icon: Building2,
              },
              {
                id: 'featured',
                label: 'Sorotan Beranda (Pin)',
                desc: 'Sematkan berita, kisah & kebutuhan',
                icon: Star,
              },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={`rounded-2xl px-3.5 py-3 border-2 text-left flex items-center justify-between gap-2.5 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#8D67B1] border-[#8D67B1] text-white shadow-[0_3px_0_#6C4B8B]'
                    : 'btn-outline-pita bg-[#FAF7FD] border-[#E4D5F0] hover:border-[#8D67B1] hover:bg-[#F6F0FA] text-[#292A29]'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      active ? 'bg-white/20 text-white' : 'bg-[#EAD6FF] text-[#6F4D91]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs sm:text-[13px] font-bold leading-snug">
                      {t.label}
                    </span>
                    <span
                      className={`block text-[11px] leading-snug mt-0.5 ${
                        active ? 'text-white/85' : 'text-[#737373]'
                      }`}
                    >
                      {t.desc}
                    </span>
                  </span>
                </span>
                {active ? (
                  <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-bold text-white shrink-0">
                    Aktif
                  </span>
                ) : (
                  <ChevronRight className="w-4 h-4 text-[#8D67B1] shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Homepage Tab (With File Upload + Link for every image!) */}
      {tab === 'homepage' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 sticker-card rounded-[28px] p-6 space-y-4">
            <h2 className="font-display text-2xl text-[#292A29]">Bagian Utama (Hero)</h2>
            <div>
              <FieldLabel>Headline Utama</FieldLabel>
              <input
                className={inputClass}
                value={hpDraft.heroHeadline}
                onChange={(e) => setHpDraft({ ...hpDraft, heroHeadline: e.target.value })}
              />
            </div>
            <div>
              <FieldLabel>Deskripsi Hero</FieldLabel>
              <textarea
                rows={3}
                className={inputClass}
                value={hpDraft.heroDescription}
                onChange={(e) => setHpDraft({ ...hpDraft, heroDescription: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel>Teks Tombol Utama</FieldLabel>
                <input
                  className={inputClass}
                  value={hpDraft.heroPrimaryCta}
                  onChange={(e) => setHpDraft({ ...hpDraft, heroPrimaryCta: e.target.value })}
                />
              </div>
              <div>
                <FieldLabel>Teks Tombol Sekunder</FieldLabel>
                <input
                  className={inputClass}
                  value={hpDraft.heroSecondaryCta}
                  onChange={(e) => setHpDraft({ ...hpDraft, heroSecondaryCta: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <FieldLabel>Gambar Hero (Link / Unggah File)</FieldLabel>
                <div className="flex gap-2">
                  <input
                    className={inputClass}
                    value={hpDraft.heroImage}
                    onChange={(e) => setHpDraft({ ...hpDraft, heroImage: e.target.value })}
                  />
                  <label className="inline-flex items-center gap-1.5 px-3.5 rounded-2xl border-2 border-[#EAD6FF] bg-[#FAF7FD] text-xs font-bold text-[#5B3D78] cursor-pointer shrink-0 hover:bg-[#EAD6FF]">
                    <Upload className="w-3.5 h-3.5" />
                    Unggah
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) readImageAsDataUrl(f, (url) => setHpDraft({ ...hpDraft, heroImage: url }));
                      }}
                      className="sr-only"
                    />
                  </label>
                </div>
                <div className="h-20 rounded-xl overflow-hidden bg-[#FAF7FD] border border-[#EFEAF5]">
                  <ImageWithFallback
                    src={hpDraft.heroImage}
                    alt="Pratinjau Hero"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <FieldLabel>Gambar Tentang Kami (Link / Unggah File)</FieldLabel>
                <div className="flex gap-2">
                  <input
                    className={inputClass}
                    value={hpDraft.aboutImage}
                    onChange={(e) => setHpDraft({ ...hpDraft, aboutImage: e.target.value })}
                  />
                  <label className="inline-flex items-center gap-1.5 px-3.5 rounded-2xl border-2 border-[#EAD6FF] bg-[#FAF7FD] text-xs font-bold text-[#5B3D78] cursor-pointer shrink-0 hover:bg-[#EAD6FF]">
                    <Upload className="w-3.5 h-3.5" />
                    Unggah
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) readImageAsDataUrl(f, (url) => setHpDraft({ ...hpDraft, aboutImage: url }));
                      }}
                      className="sr-only"
                    />
                  </label>
                </div>
                <div className="h-20 rounded-xl overflow-hidden bg-[#FAF7FD] border border-[#EFEAF5]">
                  <ImageWithFallback
                    src={hpDraft.aboutImage}
                    alt="Pratinjau Tentang"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button type="button" onClick={handleSaveHomepage} className={btnPrimaryClass}>
                <Save className="w-4 h-4" />
                Simpan Perubahan Beranda
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 sticker-card rounded-[28px] p-6 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl text-[#292A29]">Urutan & Tampilan Bagian</h2>
                <p className="text-xs text-[#737373] mt-0.5">
                  Atur urutan atau sembunyikan bagian. Bagian yang disembunyikan juga otomatis hilang dari menu navigasi, sidebar, dan halaman publik.
                </p>
              </div>
              {isOrderDirty && (
                <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold shrink-0">
                  Belum disimpan
                </span>
              )}
            </div>

            <div className="space-y-2">
              {orderItems.map((key, idx) => {
                const visible = Boolean(hpDraft[VISIBILITY_KEY[key]]);
                return (
                  <div
                    key={key}
                    className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl border ${
                      visible
                        ? 'bg-[#FAF7FD] border-[#EFEAF5]'
                        : 'bg-white border-dashed border-[#DDDAD4] opacity-65'
                    }`}
                  >
                    <span className="text-xs font-bold text-[#292A29]">
                      {idx + 1}. {SECTION_LABELS[key]}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveSection(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 rounded hover:bg-[#EAD6FF]/50 disabled:opacity-30 cursor-pointer"
                        aria-label="Geser ke atas"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, 1)}
                        disabled={idx === orderItems.length - 1}
                        className="p-1 rounded hover:bg-[#EAD6FF]/50 disabled:opacity-30 cursor-pointer"
                        aria-label="Geser ke bawah"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSection(key)}
                        className={`p-1 rounded cursor-pointer ${
                          visible ? 'text-[#5D8B68]' : 'text-[#737373]'
                        }`}
                        aria-label={visible ? 'Sembunyikan' : 'Tampilkan'}
                      >
                        {visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[#EFEAF5] flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleSaveOrder}
                className={`${btnPrimaryClass} flex-1 whitespace-nowrap px-4`}
              >
                <Save className="w-4 h-4 shrink-0" />
                Simpan Perubahan
              </button>
              <button
                type="button"
                onClick={handleResetOrder}
                className={`${btnOutlineClass} whitespace-nowrap px-4`}
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                {isOrderDirty ? 'Reset' : 'Default'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Organization Profile + Founders + Programs + Facilities Uploads Tab */}
      {tab === 'org' && (
        <div className="sticker-card rounded-[28px] p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFEAF5]">
            <div>
              <h2 className="font-display text-2xl text-[#292A29]">
                Profil, Program Layanan & Fasilitas
              </h2>
              <p className="text-xs text-[#737373] mt-0.5">
                Setiap poin baru langsung muncul di urutan paling atas agar mudah langsung diisi.
              </p>
            </div>
            <button type="button" onClick={handleSaveOrg} className={btnPrimaryClass}>
              <Save className="w-4 h-4" />
              Simpan Profil Organisasi
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel>Nama Organisasi</FieldLabel>
              <input
                className={inputClass}
                value={orgDraft.name}
                onChange={(e) => setOrgDraft({ ...orgDraft, name: e.target.value })}
              />
            </div>
            <div>
              <FieldLabel>Nama Singkat / Brand</FieldLabel>
              <input
                className={inputClass}
                value={orgDraft.shortName}
                onChange={(e) => setOrgDraft({ ...orgDraft, shortName: e.target.value })}
              />
            </div>
          </div>

          <div>
            <FieldLabel>Deskripsi Singkat (Footer & Ringkasan)</FieldLabel>
            <textarea
              rows={2}
              className={inputClass}
              value={orgDraft.shortDescription}
              onChange={(e) => setOrgDraft({ ...orgDraft, shortDescription: e.target.value })}
            />
          </div>

          <div>
            <FieldLabel>Pengantar Tentang Kami</FieldLabel>
            <textarea
              rows={3}
              className={inputClass}
              value={orgDraft.aboutIntro}
              onChange={(e) => setOrgDraft({ ...orgDraft, aboutIntro: e.target.value })}
            />
          </div>

          <div>
            <FieldLabel>Sejarah & Latar Belakang</FieldLabel>
            <textarea
              rows={4}
              className={inputClass}
              value={orgDraft.history}
              onChange={(e) => setOrgDraft({ ...orgDraft, history: e.target.value })}
            />
          </div>

          <div>
            <FieldLabel>Visi</FieldLabel>
            <textarea
              rows={2}
              className={inputClass}
              value={orgDraft.vision}
              onChange={(e) => setOrgDraft({ ...orgDraft, vision: e.target.value })}
            />
          </div>

          {/* Profil Pendiri (Founder) Tunggal with Photo Upload */}
          <div className="space-y-3 pt-4 border-t border-[#EFEAF5]">
            <FieldLabel>Profil Pendiri (Founder) di Halaman Tentang Kami</FieldLabel>
            {(() => {
              const f =
                (orgDraft.founders && orgDraft.founders[0]) ||
                SEED_DATABASE.organization.founders[0];
              const updateFounder = (patch: Partial<typeof f>) => {
                setOrgDraft({
                  ...orgDraft,
                  founders: [{ ...f, ...patch }],
                });
              };
              return (
                <div className="rounded-2xl bg-[#FAF7FD] border border-[#EFEAF5] p-4 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      className={inputClass}
                      value={f.name}
                      placeholder="Nama Lengkap Pendiri"
                      onChange={(e) => updateFounder({ name: e.target.value })}
                    />
                    <input
                      className={inputClass}
                      value={f.role}
                      placeholder="Peran / Jabatan"
                      onChange={(e) => updateFounder({ role: e.target.value })}
                    />
                  </div>
                  <textarea
                    rows={2}
                    className={inputClass}
                    value={f.bio}
                    placeholder="Biografi singkat pendiri..."
                    onChange={(e) => updateFounder({ bio: e.target.value })}
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      className={`${inputClass} flex-1`}
                      value={f.photo}
                      placeholder="URL atau unggah foto pendiri"
                      onChange={(e) => updateFounder({ photo: e.target.value })}
                    />
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl border-2 border-[#EAD6FF] bg-white text-xs font-bold text-[#5B3D78] cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      Unggah Foto
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            readImageAsDataUrl(file, (url) => updateFounder({ photo: url }));
                          }
                        }}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Program Layanan Add / Edit */}
          <div className="space-y-3 pt-4 border-t border-[#EFEAF5]">
            <div className="flex items-center justify-between">
              <FieldLabel>Program Layanan (Tampil di Beranda & Halaman Program)</FieldLabel>
              <button
                type="button"
                onClick={() =>
                  setOrgDraft({
                    ...orgDraft,
                    programs: [
                      {
                        id: generateId('prog'),
                        title: '',
                        summary: '',
                        icon: 'Home',
                      },
                      ...(orgDraft.programs || []),
                    ],
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-bold text-[#8D67B1] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah program
              </button>
            </div>
            {(orgDraft.programs || []).map((prog, idx) => (
              <div
                key={prog.id}
                className="rounded-2xl bg-[#FAF7FD] border border-[#EFEAF5] p-4 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <input
                    className={`${inputClass} flex-1`}
                    value={prog.title}
                    placeholder="Nama program layanan (mis. Akomodasi Singgah Sementara)"
                    onChange={(e) => {
                      const next = [...(orgDraft.programs || [])];
                      next[idx] = { ...prog, title: e.target.value };
                      setOrgDraft({ ...orgDraft, programs: next });
                    }}
                  />
                  <div className="flex items-center gap-2">
                    <select
                      className={`${inputClass} sm:w-52`}
                      value={prog.icon || 'Home'}
                      aria-label="Pilih ikon program"
                      onChange={(e) => {
                        const next = [...(orgDraft.programs || [])];
                        next[idx] = { ...prog, icon: e.target.value };
                        setOrgDraft({ ...orgDraft, programs: next });
                      }}
                    >
                      <option value="Home">Ikon Rumah / Akomodasi</option>
                      <option value="HeartHandshake">Ikon Pendampingan</option>
                      <option value="Utensils">Ikon Dapur / Konsumsi</option>
                      <option value="MessageCircleHeart">Ikon Konsultasi / Edukasi</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        setOrgDraft({
                          ...orgDraft,
                          programs: (orgDraft.programs || []).filter((_, i) => i !== idx),
                        })
                      }
                      className="p-2.5 rounded-xl border border-[#EAE8E6] text-rose-600 hover:bg-rose-50 shrink-0 cursor-pointer"
                      aria-label="Hapus program"
                      title="Hapus program"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <textarea
                  rows={2}
                  className={inputClass}
                  value={prog.summary}
                  placeholder="Ringkasan atau deskripsi program layanan..."
                  onChange={(e) => {
                    const next = [...(orgDraft.programs || [])];
                    next[idx] = { ...prog, summary: e.target.value };
                    setOrgDraft({ ...orgDraft, programs: next });
                  }}
                />
              </div>
            ))}
          </div>

          {/* Facilities Add / Edit / Optional Description / Image Upload */}
          <div className="space-y-3 pt-4 border-t border-[#EFEAF5]">
            <div className="flex items-center justify-between">
              <FieldLabel>Fasilitas Rumah Singgah (Link atau Unggah File)</FieldLabel>
              <button
                type="button"
                onClick={() =>
                  setOrgDraft({
                    ...orgDraft,
                    facilities: [
                      {
                        id: generateId('fac'),
                        title: '',
                        description: '',
                        image: '/images/facility-room.jpg',
                      },
                      ...orgDraft.facilities,
                    ],
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-bold text-[#8D67B1] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah fasilitas
              </button>
            </div>
            {orgDraft.facilities.map((fac, idx) => (
              <div
                key={fac.id}
                className="rounded-2xl bg-[#FAF7FD] border border-[#EFEAF5] p-4 space-y-3"
              >
                <div className="flex items-center gap-2">
                  <input
                    className={inputClass}
                    value={fac.title}
                    placeholder="Nama fasilitas (mis. Kamar Istirahat Tenang)"
                    onChange={(e) => {
                      const next = [...orgDraft.facilities];
                      next[idx] = { ...fac, title: e.target.value };
                      setOrgDraft({ ...orgDraft, facilities: next });
                    }}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setOrgDraft({
                        ...orgDraft,
                        facilities: orgDraft.facilities.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-2.5 rounded-xl border border-[#EAE8E6] text-rose-600 hover:bg-rose-50 shrink-0 cursor-pointer"
                    aria-label="Hapus fasilitas"
                    title="Hapus fasilitas"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <textarea
                    rows={2}
                    className={inputClass}
                    value={fac.description || ''}
                    placeholder="Keterangan fasilitas (opsional)..."
                    onChange={(e) => {
                      const next = [...orgDraft.facilities];
                      next[idx] = { ...fac, description: e.target.value };
                      setOrgDraft({ ...orgDraft, facilities: next });
                    }}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    className={`${inputClass} flex-1`}
                    value={fac.image || ''}
                    placeholder="URL gambar atau klik Unggah"
                    onChange={(e) => {
                      const next = [...orgDraft.facilities];
                      next[idx] = { ...fac, image: e.target.value };
                      setOrgDraft({ ...orgDraft, facilities: next });
                    }}
                  />
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl border-2 border-[#EAD6FF] bg-white text-xs font-bold text-[#5B3D78] cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    Unggah
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          readImageAsDataUrl(file, (url) => {
                            const next = [...orgDraft.facilities];
                            next[idx] = { ...fac, image: url };
                            setOrgDraft({ ...orgDraft, facilities: next });
                          });
                        }
                      }}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>

          {([
            ['mission', 'Poin Misi'],
            ['objectives', 'Tujuan Organisasi'],
            ['stayRequirements', 'Persyaratan Singgah'],
            ['stayRules', 'Tata Tertib Rumah Singgah'],
          ] as const).map(([field, label]) => (
            <div key={field} className="space-y-2.5 pt-3 border-t border-[#EFEAF5]">
              <div className="flex items-center justify-between">
                <FieldLabel>{label}</FieldLabel>
                <button
                  type="button"
                  onClick={() => addListItem(field)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#8D67B1] hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah poin
                </button>
              </div>
              {orgDraft[field].map((item, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    className={inputClass}
                    value={item}
                    onChange={(e) => updateListItem(field, idx, e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => removeListItem(field, idx)}
                    className="p-2.5 rounded-xl border border-[#EAE8E6] text-rose-600 hover:bg-rose-50 shrink-0"
                    aria-label="Hapus poin"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          ))}

          <button type="button" onClick={handleSaveOrg} className={btnPrimaryClass}>
            <Save className="w-4 h-4" />
            Simpan Profil Organisasi
          </button>
        </div>
      )}

      {/* Featured Content Pinning Tab */}
      {tab === 'featured' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="sticker-card rounded-[26px] p-5 space-y-3">
            <h3 className="font-display text-xl text-[#292A29]">Berita Pilihan</h3>
            <p className="text-xs text-[#737373]">Disematkan ke bagian Berita Beranda.</p>
            <div className="space-y-2">
              {db.news.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => toggleNewsFeatured(n.id)}
                  className={`w-full text-left p-3 rounded-2xl border flex items-start gap-2.5 transition-colors cursor-pointer ${
                    n.featured ? 'bg-[#F6F0FA] border-[#8D67B1]' : 'bg-[#FAF7FD] border-[#EFEAF5]'
                  }`}
                >
                  <Star
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      n.featured ? 'fill-[#8D67B1] text-[#8D67B1]' : 'text-[#9A9A9A]'
                    }`}
                  />
                  <span className="text-xs font-semibold text-[#292A29] leading-snug">
                    {n.title}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="sticker-card rounded-[26px] p-5 space-y-3">
            <h3 className="font-display text-xl text-[#292A29]">Kisah Survivor Pilihan</h3>
            <p className="text-xs text-[#737373]">Hanya tampil bila sudah disetujui publik.</p>
            <div className="space-y-2">
              {db.stories.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => toggleStoryFeatured(s.id)}
                  className={`w-full text-left p-3 rounded-2xl border flex items-start gap-2.5 transition-colors cursor-pointer ${
                    s.featured ? 'bg-[#F6F0FA] border-[#8D67B1]' : 'bg-[#FAF7FD] border-[#EFEAF5]'
                  }`}
                >
                  <Star
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      s.featured ? 'fill-[#8D67B1] text-[#8D67B1]' : 'text-[#9A9A9A]'
                    }`}
                  />
                  <span className="text-xs font-semibold text-[#292A29] leading-snug">
                    {s.displayName}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="sticker-card rounded-[26px] p-5 space-y-3">
            <h3 className="font-display text-xl text-[#292A29]">Kebutuhan Mendesak</h3>
            <p className="text-xs text-[#737373]">Disematkan ke bagian Kebutuhan Beranda.</p>
            <div className="space-y-2">
              {db.needs.map((need) => (
                <button
                  key={need.id}
                  type="button"
                  onClick={() => toggleNeedFeatured(need.id)}
                  className={`w-full text-left p-3 rounded-2xl border flex items-start gap-2.5 transition-colors cursor-pointer ${
                    need.featured ? 'bg-[#EDF4E9] border-[#5D8B68]' : 'bg-[#FAF7FD] border-[#EFEAF5]'
                  }`}
                >
                  <Star
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      need.featured ? 'fill-[#5D8B68] text-[#5D8B68]' : 'text-[#9A9A9A]'
                    }`}
                  />
                  <span className="text-xs font-semibold text-[#292A29] leading-snug">
                    {need.name}{' '}
                    <span className="text-[#737373] font-normal">({need.priority})</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
