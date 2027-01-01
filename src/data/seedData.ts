import { PitaDatabase } from '../types';

export const SEED_DATABASE: PitaDatabase = {
  organization: {
    name: 'Rumah Singgah Kanker Etam',
    shortName: 'PITA',
    tagline: 'Tempat Singgah, Ruang Berbagi Harapan',
    shortDescription:
      'Platform layanan informasi dan tempat singgah sementara yang hangat bagi pasien kanker beserta keluarga pendamping selama menjalani perjalanan pengobatan.',
    aboutIntro:
      'Rumah Singgah Kanker Etam (PITA) hadir sebagai rumah sementara yang aman, tenang, dan penuh empati bagi pasien kanker dari luar daerah beserta keluarga pendampingnya.',
    history:
      'Rumah Singgah Kanker Etam berawal dari semangat gotong royong relawan dan masyarakat yang menyadari betapa beratnya beban biaya akomodasi serta rasa kesepian bagi pasien kanker rujukan yang harus menjalani pengobatan berulang di luar kota asal.',
    vision:
      'Mewujudkan rumah singgah yang hangat, bermartabat, dan inklusif sehingga setiap pasien kanker beserta keluarga dapat menjalani masa pengobatan dengan ketenangan, rasa kebersamaan, dan harapan.',
    mission: [
      'Menyediakan tempat istirahat sementara yang bersih, aman, dan nyaman bagi pasien serta keluarga pendamping dari luar daerah.',
    ],
    objectives: [
      'Meringankan beban akomodasi sementara bagi keluarga pasien rujukan dari luar Kota Samarinda.',
    ],
    founders: [
      {
        id: 'founder-1',
        name: 'Ibu Etam Pratiwi',
        role: 'Pendiri & Inisiator Rumah Singgah',
        bio: 'Inisiator komunitas yang menggerakkan rumah singgah sederhana agar pasien rujukan dari luar daerah memiliki ruang beristirahat yang layak dan penuh kekeluargaan. Nama, foto, dan biografi pendiri dapat diperbarui langsung melalui menu Manajemen Konten di Dashboard Admin.',
        photo: '/images/about-community.jpg',
      },
    ],
    programs: [
      {
        id: 'prog-1',
        title: 'Akomodasi Singgah Sementara',
        summary:
          'Tempat istirahat layak bagi pasien kanker dan pendamping dari luar kota selama menjalani jadwal kontrol maupun terapi lanjutan.',
        icon: 'Home',
      },
    ],
    facilities: [
      {
        id: 'fac-1',
        title: 'Kamar Istirahat Tenang',
        description:
          'Ruang tidur bersih dengan sirkulasi udara baik, pencahayaan lembut, tempat tidur nyaman, dan penyimpanan barang pribadi.',
        image: '/images/facility-room.jpg',
      },
    ],
    stayRequirements: [
      'Pasien berasal dari luar Kota Samarinda yang dibuktikan dengan identitas atau surat rujukan medis yang berlaku.',
      'Melampirkan maksimal 3 dokumen pendukung (surat rujukan/jadwal kontrol/identitas) beserta keterangannya.',
      'Didampingi maksimal 1 orang keluarga pendamping dewasa selama masa singgah.',
    ],
    stayRules: [
      'Menjaga ketenangan terutama pada jam istirahat malam (21.00 – 06.00 WITA).',
      'Menjaga kebersihan kamar tidur, kamar mandi, dan dapur bersama setelah digunakan.',
      'Dilarang merokok di seluruh area rumah singgah dan memberitahukan admin jika ada perubahan jadwal.',
    ],
  },

  settings: {
    homepage: {
      heroHeadline: 'Tempat Singgah, Ruang Berbagi Harapan.',
      heroDescription:
        'Rumah Singgah Kanker Etam hadir sebagai tempat bernaung dan memberikan dukungan bagi pasien kanker beserta keluarga dari luar daerah yang sedang menjalani perjalanan pengobatan.',
      heroImage: '/images/hero-shelter.jpg',
      heroPrimaryCta: 'Ajukan Singgah',
      heroSecondaryCta: 'Kenali Kami',
      aboutImage: '/images/about-community.jpg',
      showPrograms: true,
      showNeeds: true,
      showNews: true,
      showStories: true,
      showDonationPreview: true,
      showContact: true,
      sectionOrder: [
        'programs',
        'needs',
        'news',
        'stories',
        'donation',
        'contact',
      ],
    },
    contact: {
      whatsappNumber: '6281200001234',
      whatsappDisplay: '+62 812-0000-1234',
      developerWhatsappNumber: '6281200009999',
      developerName: 'Tim Developer PITA',
      contactPersonName: 'Koordinator Layanan PITA',
      contactPersonRole: 'Pengurus Rumah Singgah',
      instagramUrl: 'https://instagram.com',
      instagramHandle: '@rumahsinggahkankeretam',
      facebookUrl: 'https://facebook.com',
      facebookName: 'Rumah Singgah Kanker Etam',
      address: 'Jl. Kemanusiaan No. 18, Kel. Air Hitam, Kec. Samarinda Ulu',
      city: 'Samarinda, Kalimantan Timur',
      mapsUrl: 'https://maps.google.com/?q=Samarinda+Kalimantan+Timur',
      mapsEmbedQuery: 'Samarinda, Kalimantan Timur',
      operatingHours: 'Senin – Minggu, 08.00 – 20.00 WITA',
      email: 'halo@rumahsinggahkankeretam.org',
    },
    brand: {
      primaryColor: '#8D67B1',
      secondaryColor: '#5D8B68',
      accentLavender: '#EAD6FF',
      accentSage: '#C2D8B6',
    },
    updatedAt: '2026-12-28T08:00:00.000Z',
  },

  applications: [
    {
      id: 'app-001',
      referenceNumber: 'PITA-20261228-1001',
      submittedAt: '2026-12-28T09:15:00.000Z',
      patientName: 'Siti Rahmawati',
      patientDob: '1976-04-12',
      diagnosis: 'Kanker Payudara — Kontrol Kemoterapi',
      patientPhone: '081255001122',
      originCity: 'Bontang',
      companionName: 'Agus Setiawan',
      companionPhone: '081255001123',
      requestedArrivalDate: '2026-12-30',
      expectedDuration: '5 hari',
      additionalInfo: 'Memerlukan kamar lantai dasar karena pasien cepat lelah saat naik tangga.',
      supportingDocs: [
        {
          fileName: 'surat-rujukan.pdf',
          fileType: 'application/pdf',
          fileSize: 245760,
          uploadedAt: '2026-12-28T09:14:00.000Z',
        },
      ],
      supportingDocNotes: 'Surat rujukan jadwal kontrol poli onkologi dari RS asal Bontang.',
      status: 'Menunggu Verifikasi',
      adminNotes: 'Berkas telah terlampir dan siap diverifikasi admin.',
      statusHistory: [
        {
          id: 'sh-1',
          date: '2026-12-28T09:15:00.000Z',
          status: 'Menunggu Verifikasi',
          note: 'Pengajuan baru diterima melalui formulir website.',
          actor: 'Sistem (Publik)',
        },
      ],
    },
  ],

  residents: [
    {
      id: 'res-001',
      patientName: 'Nadia Kartika',
      patientDob: '1989-02-19',
      diagnosis: 'Limfoma — Evaluasi Pengobatan',
      patientPhone: '085266003344',
      originCity: 'Berau',
      companionName: 'Dwi Lestari',
      companionPhone: '085266003345',
      arrivalDate: '2026-12-20',
      expectedDepartureDate: '2026-12-31',
      status: 'Aktif',
      operationalNotes: 'Mengikuti kegiatan santai pagi di beranda. Kondisi stabil.',
      createdAt: '2026-12-20T11:20:00.000Z',
      history: [
        {
          id: 'rh-1a',
          date: '2026-12-20T11:20:00.000Z',
          type: 'Masuk',
          description: 'Data penyinggah dicatat aktif.',
          actor: 'Admin',
        },
      ],
    },
  ],

  news: [
    {
      id: 'news-001',
      slug: 'ruang-sapa-pagi-dan-dokumentasi-kegiatan-pita',
      title: 'Ruang Sapa Pagi: Kebersamaan & Dokumentasi Fasilitas Rumah Singgah',
      category: 'Dokumentasi',
      excerpt:
        'Suasana hangat di beranda serta ruang bersama yang nyaman membantu pasien dan keluarga merasa seperti di rumah sendiri.',
      content:
        'Melalui kegiatan sederhana di beranda yang teduh, para keluarga pendamping dapat saling menyapa, berbagi cerita, dan beristirahat dengan tenang.\n\nSeluruh dokumentasi kegiatan tersedia secara terstruktur di menu Berita & Pengumuman sesuai kategorinya.',
      coverImage: '/images/news-activity.jpg',
      publishedAt: '2026-12-28',
      author: 'Admin PITA',
      status: 'Dipublikasikan',
      featured: true,
    },
  ],

  stories: [
    {
      id: 'story-001',
      slug: 'ibu-m-menemukan-tenang-di-tengah-perjalanan',
      displayName: 'Ibu M.',
      subtitle: 'Kisah Keluarga Pendamping',
      excerpt:
        '“Hal yang paling berarti bagi saya bukan sekadar tempat tidur, melainkan rasa tenang saat ada yang menyapa dengan tulus di pagi hari.”',
      fullStory:
        'Ketika harus menjalani kontrol berulang dari luar daerah, memiliki ruang singgah yang bersih dan hangat sangat membantu meringankan beban keluarga.\n\nDi Rumah Singgah Kanker Etam, saling menyapa di pagi hari dan berbagi pengalaman bersama sesama pendamping menumbuhkan ketenangan serta semangat baru selama masa pengobatan.',
      photo: '/images/news-activity.jpg',
      publishedAt: '2026-12-28',
      consentApproved: true,
      published: true,
      featured: true,
    },
  ],

  donations: [
    {
      id: 'don-001',
      date: '2026-12-26',
      type: 'Pemasukan',
      category: 'Donasi Umum',
      description: 'Donasi masyarakat untuk operasional rumah singgah',
      amount: 5500000,
      donorName: 'Donatur Hamba Allah (Privat)',
      proofNote: 'Diterima melalui rekening operasional rumah singgah.',
      approvedForPublic: true,
      createdAt: '2026-12-26T10:00:00.000Z',
    },
    {
      id: 'don-002',
      date: '2026-12-27',
      type: 'Pengeluaran',
      category: 'Bahan Pangan',
      description: 'Pembelian bahan pokok dapur bersama dan perlengkapan kebersihan',
      amount: 1450000,
      proofNote: 'Belanja kebutuhan dapur bersama pekan keempat.',
      approvedForPublic: true,
      createdAt: '2026-12-27T11:45:00.000Z',
    },
  ],

  needs: [
    {
      id: 'need-001',
      name: 'Beras Medium & Bahan Pangan Pokok',
      description: 'Kebutuhan pokok harian untuk dapur bersama pasien dan keluarga pendamping.',
      unitInfo: 'Target: 50 kg / bulan',
      priority: 'Mendesak',
      fulfilled: false,
      published: true,
      featured: true,
      updatedAt: '2026-12-28',
    },
  ],

  whatsappTemplates: [
    {
      id: 'wa-001',
      name: 'Konfirmasi & Informasi Pengajuan Singgah',
      scenario: 'diterima_verifikasi',
      body: `Halo Bapak/Ibu {{recipientName}},\n\nTerima kasih telah menghubungi *PITA – Rumah Singgah Kanker Etam*.\n\nBerikut informasi terkait layanan singgah atas nama *{{patientName}}* ({{referenceNumber}}):\n• Rencana kedatangan: {{arrivalDate}}\n• Catatan: {{note}}\n\nSilakan membalas pesan ini apabila ada hal yang ingin ditanyakan.\n\nSalam hangat,\nAdmin Rumah Singgah Kanker Etam`,
      updatedAt: '2026-12-28',
    },
  ],
};
