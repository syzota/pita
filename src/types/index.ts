export type RoleId = 'admin';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  username: string;
  roleLabel: string;
}

export interface ProgramItem {
  id: string;
  title: string;
  summary: string;
  icon: string;
}

export interface FacilityItem {
  id: string;
  title: string;
  description: string;
  image?: string;
}

export interface FounderProfile {
  id: string;
  name: string;
  role: string;
  bio: string;
  photo: string;
}

export interface OrganizationProfile {
  name: string;
  shortName: string;
  tagline: string;
  shortDescription: string;
  aboutIntro: string;
  history: string;
  vision: string;
  mission: string[];
  objectives: string[];
  founders: FounderProfile[];
  programs: ProgramItem[];
  facilities: FacilityItem[];
  stayRequirements: string[];
  stayRules: string[];
}

export interface ContactSettings {
  whatsappNumber: string;
  whatsappDisplay: string;
  developerWhatsappNumber: string;
  developerName: string;
  contactPersonName: string;
  contactPersonRole: string;
  instagramUrl: string;
  instagramHandle: string;
  facebookUrl: string;
  facebookName: string;
  address: string;
  city: string;
  mapsUrl: string;
  mapsEmbedQuery: string;
  operatingHours: string;
  email: string;
}

export interface HomepageSettings {
  heroHeadline: string;
  heroDescription: string;
  heroImage: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  aboutImage: string;
  showPrograms: boolean;
  showNeeds: boolean;
  showNews: boolean;
  showStories: boolean;
  showDonationPreview: boolean;
  showContact: boolean;
  sectionOrder: Array<
    | 'programs'
    | 'needs'
    | 'news'
    | 'stories'
    | 'donation'
    | 'contact'
  >;
}

export interface BrandSettings {
  primaryColor: string;
  secondaryColor: string;
  accentLavender: string;
  accentSage: string;
  logoDataUrl?: string;
}

export interface WebsiteSettings {
  homepage: HomepageSettings;
  contact: ContactSettings;
  brand: BrandSettings;
  updatedAt: string;
}

export type ApplicationStatus = 'Menunggu Verifikasi' | 'Diterima' | 'Ditolak';

export interface StatusHistoryEntry {
  id: string;
  date: string;
  status: ApplicationStatus;
  note: string;
  actor: string;
}

export interface UploadedDocMeta {
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
  previewDataUrl?: string;
}

export interface StayApplication {
  id: string;
  referenceNumber: string;
  submittedAt: string;
  // Patient info (private)
  patientName: string;
  patientDob: string;
  diagnosis: string;
  patientPhone: string;
  originCity: string;
  // Companion info (private)
  companionName: string;
  companionPhone: string;
  // Stay request
  requestedArrivalDate: string;
  expectedDuration: string;
  additionalInfo: string;
  /** Up to 3 supporting files */
  supportingDocs: UploadedDocMeta[];
  /** Description/notes for supporting documents */
  supportingDocNotes: string;
  // Administrative workflow
  status: ApplicationStatus;
  adminNotes: string;
  statusHistory: StatusHistoryEntry[];
  linkedResidentId?: string;
}

export type ResidentStatus = 'Aktif' | 'Selesai Singgah' | 'Dirujuk';

export interface ResidentHistory {
  id: string;
  date: string;
  type: 'Masuk' | 'Catatan' | 'Perubahan Status' | 'Kepulangan';
  description: string;
  actor: string;
}

export interface Resident {
  id: string;
  applicationId?: string;
  // Patient info (private)
  patientName: string;
  patientDob: string;
  diagnosis: string;
  patientPhone: string;
  originCity: string;
  // Companion info (private, separated clearly)
  companionName: string;
  companionPhone: string;
  // Stay details
  arrivalDate: string;
  expectedDepartureDate: string;
  actualDepartureDate?: string;
  status: ResidentStatus;
  operationalNotes: string;
  history: ResidentHistory[];
  createdAt: string;
}

export type NewsCategory =
  | 'Kegiatan'
  | 'Pengumuman'
  | 'Donasi'
  | 'Dokumentasi';

export interface NewsItem {
  id: string;
  slug: string;
  title: string;
  category: NewsCategory;
  excerpt: string;
  content: string;
  coverImage: string;
  publishedAt: string;
  author: string;
  status: 'Dipublikasikan' | 'Draf';
  featured: boolean;
}

export interface SurvivorStory {
  id: string;
  slug: string;
  displayName: string;
  subtitle: string;
  excerpt: string;
  fullStory: string;
  photo: string;
  publishedAt: string;
  consentApproved: boolean;
  published: boolean;
  featured: boolean;
}

export type TransactionType = 'Pemasukan' | 'Pengeluaran';

export interface DonationTransaction {
  id: string;
  date: string;
  type: TransactionType;
  category: string;
  description: string;
  amount: number;
  /** Strictly private — never exposed on public transparency page */
  donorName?: string;
  /** Optional text note (private in admin) */
  proofNote?: string;
  /** Optional receipt/nota photo data URL or image link (private in admin) */
  proofImage?: string;
  /** Optional original filename of the uploaded receipt photo */
  proofFileName?: string;
  approvedForPublic: boolean;
  createdAt: string;
}

export type NeedPriority = 'Mendesak' | 'Prioritas' | 'Normal';

export interface UrgentNeed {
  id: string;
  name: string;
  description: string;
  unitInfo: string;
  priority: NeedPriority;
  fulfilled: boolean;
  published: boolean;
  featured: boolean;
  updatedAt: string;
}

export interface WhatsAppTemplate {
  id: string;
  name: string;
  scenario:
    | 'diterima_verifikasi'
    | 'pengajuan_diterima'
    | 'pengajuan_ditolak'
    | 'panduan_kedatangan'
    | 'pengumuman_penting'
    | 'pembaruan_operasional';
  body: string;
  updatedAt: string;
}

export interface PitaDatabase {
  organization: OrganizationProfile;
  settings: WebsiteSettings;
  applications: StayApplication[];
  residents: Resident[];
  news: NewsItem[];
  stories: SurvivorStory[];
  donations: DonationTransaction[];
  needs: UrgentNeed[];
  whatsappTemplates: WhatsAppTemplate[];
}
