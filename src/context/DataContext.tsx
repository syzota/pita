import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DonationTransaction,
  NewsItem,
  OrganizationProfile,
  PitaDatabase,
  Resident,
  ResidentStatus,
  StayApplication,
  SurvivorStory,
  UrgentNeed,
  WebsiteSettings,
  WhatsAppTemplate,
} from '../types';
import { SEED_DATABASE } from '../data/seedData';
import { calculateFinancialSummary, generateId, generateReferenceNumber } from '../utils/format';

const STORAGE_KEY = 'pita_rske_db_v3';

function loadDatabase(): PitaDatabase {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_DATABASE;
    const parsed = JSON.parse(raw) as Partial<PitaDatabase>;
    return {
      organization: {
        ...SEED_DATABASE.organization,
        ...(parsed.organization ?? {}),
        founders: Array.isArray(parsed.organization?.founders)
          ? parsed.organization.founders
          : SEED_DATABASE.organization.founders,
        programs: Array.isArray(parsed.organization?.programs)
          ? parsed.organization.programs
          : SEED_DATABASE.organization.programs,
        facilities: Array.isArray(parsed.organization?.facilities)
          ? parsed.organization.facilities
          : SEED_DATABASE.organization.facilities,
      },
      settings: parsed.settings ?? SEED_DATABASE.settings,
      applications: Array.isArray(parsed.applications)
        ? parsed.applications
        : SEED_DATABASE.applications,
      residents: Array.isArray(parsed.residents)
        ? parsed.residents
        : SEED_DATABASE.residents,
      news: Array.isArray(parsed.news) ? parsed.news : SEED_DATABASE.news,
      stories: Array.isArray(parsed.stories) ? parsed.stories : SEED_DATABASE.stories,
      donations: Array.isArray(parsed.donations)
        ? parsed.donations
        : SEED_DATABASE.donations,
      needs: Array.isArray(parsed.needs) ? parsed.needs : SEED_DATABASE.needs,
      whatsappTemplates: Array.isArray(parsed.whatsappTemplates)
        ? parsed.whatsappTemplates
        : SEED_DATABASE.whatsappTemplates,
    };
  } catch {
    return SEED_DATABASE;
  }
}

export interface SubmitApplicationInput {
  patientName: string;
  patientDob: string;
  diagnosis: string;
  patientPhone: string;
  originCity: string;
  companionName: string;
  companionPhone: string;
  requestedArrivalDate: string;
  expectedDuration: string;
  additionalInfo: string;
  supportingDocs: StayApplication['supportingDocs'];
  supportingDocNotes: string;
}

export interface PublicDonationEntry {
  id: string;
  date: string;
  type: DonationTransaction['type'];
  category: string;
  description: string;
  amount: number;
}

interface DataContextValue {
  db: PitaDatabase;
  publicNews: NewsItem[];
  publicStories: SurvivorStory[];
  publicNeeds: UrgentNeed[];
  publicDonations: PublicDonationEntry[];
  publicFinancialSummary: {
    totalIncome: number;
    totalExpenses: number;
    balance: number;
    count: number;
  };
  submitApplication: (input: SubmitApplicationInput) => StayApplication;
  updateApplication: (id: string, patch: Partial<StayApplication>) => void;
  acceptApplication: (
    id: string,
    opts: { expectedDepartureDate: string; note: string; actor: string }
  ) => { ok: boolean; residentId?: string; message: string };
  rejectApplication: (id: string, reason: string, actor: string) => void;
  deleteApplication: (id: string) => void;
  addResident: (resident: Omit<Resident, 'id' | 'createdAt' | 'history'>, actor: string) => Resident;
  updateResident: (id: string, patch: Partial<Resident>, historyNote?: string, actor?: string) => void;
  addResidentNote: (id: string, note: string, actor: string) => void;
  updateResidentStatus: (
    id: string,
    status: ResidentStatus,
    note: string,
    actor: string,
    actualDepartureDate?: string
  ) => void;
  deleteResident: (id: string) => void;
  saveNews: (item: NewsItem) => void;
  deleteNews: (id: string) => void;
  toggleNewsFeatured: (id: string) => void;
  saveStory: (item: SurvivorStory) => void;
  deleteStory: (id: string) => void;
  toggleStoryFeatured: (id: string) => void;
  toggleStoryPublished: (id: string) => void;
  saveDonation: (item: DonationTransaction) => void;
  deleteDonation: (id: string) => void;
  saveNeed: (item: UrgentNeed) => void;
  deleteNeed: (id: string) => void;
  toggleNeedFeatured: (id: string) => void;
  toggleNeedFulfilled: (id: string) => void;
  updateOrganization: (patch: Partial<OrganizationProfile>) => void;
  updateSettings: (settings: WebsiteSettings) => void;
  saveWhatsAppTemplate: (template: WhatsAppTemplate) => void;
  resetData: () => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<PitaDatabase>(() => loadDatabase());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Storage quota guard
    }
  }, [db]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--color-pita-purple', db.settings.brand.primaryColor || '#8D67B1');
    root.style.setProperty('--color-sage', db.settings.brand.secondaryColor || '#5D8B68');
    root.style.setProperty('--color-lavender-light', db.settings.brand.accentLavender || '#EAD6FF');
    root.style.setProperty('--color-sage-light', db.settings.brand.accentSage || '#C2D8B6');
  }, [db.settings.brand]);

  const publicNews = useMemo(
    () =>
      db.news
        .filter((n) => n.status === 'Dipublikasikan')
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [db.news]
  );

  const publicStories = useMemo(
    () =>
      db.stories
        .filter((s) => s.published && s.consentApproved)
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [db.stories]
  );

  const publicNeeds = useMemo(
    () =>
      db.needs
        .filter((n) => n.published)
        .sort((a, b) => {
          if (a.fulfilled !== b.fulfilled) return a.fulfilled ? 1 : -1;
          const rank = { Mendesak: 0, Prioritas: 1, Normal: 2 };
          return rank[a.priority] - rank[b.priority];
        }),
    [db.needs]
  );

  const publicDonations = useMemo<PublicDonationEntry[]>(
    () =>
      db.donations
        .filter((d) => d.approvedForPublic)
        .sort((a, b) => b.date.localeCompare(a.date))
        .map(({ id, date, type, category, description, amount }) => ({
          id,
          date,
          type,
          category,
          description,
          amount,
        })),
    [db.donations]
  );

  const publicFinancialSummary = useMemo(
    () => calculateFinancialSummary(db.donations, true),
    [db.donations]
  );

  const submitApplication = useCallback((input: SubmitApplicationInput): StayApplication => {
    const now = new Date().toISOString();
    const created: StayApplication = {
      id: generateId('app'),
      referenceNumber: generateReferenceNumber(),
      submittedAt: now,
      ...input,
      status: 'Menunggu Verifikasi',
      adminNotes: '',
      statusHistory: [
        {
          id: generateId('sh'),
          date: now,
          status: 'Menunggu Verifikasi',
          note: 'Pengajuan baru diterima melalui formulir website publik.',
          actor: 'Sistem (Publik)',
        },
      ],
    };
    setDb((prev) => ({
      ...prev,
      applications: [created, ...prev.applications],
    }));
    return created;
  }, []);

  const updateApplication = useCallback((id: string, patch: Partial<StayApplication>) => {
    setDb((prev) => ({
      ...prev,
      applications: prev.applications.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
  }, []);

  const acceptApplication = useCallback(
    (
      id: string,
      opts: { expectedDepartureDate: string; note: string; actor: string }
    ) => {
      let result: { ok: boolean; residentId?: string; message: string } = {
        ok: false,
        message: 'Pengajuan tidak ditemukan.',
      };

      setDb((prev) => {
        const app = prev.applications.find((a) => a.id === id);
        if (!app) return prev;

        const existingResident = prev.residents.find(
          (r) =>
            r.id === app.linkedResidentId ||
            (r.applicationId === app.id && r.status === 'Aktif')
        );

        const now = new Date().toISOString();
        if (existingResident) {
          result = {
            ok: true,
            residentId: existingResident.id,
            message: 'Pengajuan sudah terhubung dengan data penyinggah aktif.',
          };
          return {
            ...prev,
            applications: prev.applications.map((a) =>
              a.id === id
                ? {
                    ...a,
                    status: 'Diterima',
                    linkedResidentId: existingResident.id,
                  }
                : a
            ),
          };
        }

        const newResident: Resident = {
          id: generateId('res'),
          applicationId: app.id,
          patientName: app.patientName,
          patientDob: app.patientDob,
          diagnosis: app.diagnosis,
          patientPhone: app.patientPhone,
          originCity: app.originCity,
          companionName: app.companionName,
          companionPhone: app.companionPhone,
          arrivalDate: app.requestedArrivalDate,
          expectedDepartureDate: opts.expectedDepartureDate || app.requestedArrivalDate,
          status: 'Aktif',
          operationalNotes: opts.note || app.additionalInfo || '',
          createdAt: now,
          history: [
            {
              id: generateId('rh'),
              date: now,
              type: 'Masuk',
              description: `Otomatis dibuat dari pengajuan yang diterima.${
                opts.note ? ` Catatan: ${opts.note}` : ''
              }`,
              actor: opts.actor,
            },
          ],
        };

        result = {
          ok: true,
          residentId: newResident.id,
          message: 'Pengajuan diterima dan data penyinggah aktif berhasil dibuat.',
        };

        return {
          ...prev,
          applications: prev.applications.map((a) =>
            a.id === id
              ? {
                  ...a,
                  status: 'Diterima',
                  adminNotes: opts.note || a.adminNotes,
                  linkedResidentId: newResident.id,
                  statusHistory: [
                    ...a.statusHistory,
                    {
                      id: generateId('sh'),
                      date: now,
                      status: 'Diterima',
                      note:
                        opts.note ||
                        'Diterima dan dipindahkan ke Data Penyinggah Aktif.',
                      actor: opts.actor,
                    },
                  ],
                }
              : a
          ),
          residents: [newResident, ...prev.residents],
        };
      });

      return result;
    },
    []
  );

  const rejectApplication = useCallback((id: string, reason: string, actor: string) => {
    const now = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === id
          ? {
              ...a,
              status: 'Ditolak',
              adminNotes: reason,
              statusHistory: [
                ...a.statusHistory,
                {
                  id: generateId('sh'),
                  date: now,
                  status: 'Ditolak',
                  note: reason || 'Pengajuan belum dapat diterima saat ini.',
                  actor,
                },
              ],
            }
          : a
      ),
    }));
  }, []);

  const deleteApplication = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      applications: prev.applications.filter((a) => a.id !== id),
    }));
  }, []);

  const addResident = useCallback(
    (resident: Omit<Resident, 'id' | 'createdAt' | 'history'>, actor: string): Resident => {
      const now = new Date().toISOString();
      const created: Resident = {
        ...resident,
        id: generateId('res'),
        createdAt: now,
        history: [
          {
            id: generateId('rh'),
            date: now,
            type: 'Masuk',
            description: `Data penyinggah ditambahkan secara langsung oleh ${actor}.`,
            actor,
          },
        ],
      };
      setDb((prev) => ({
        ...prev,
        residents: [created, ...prev.residents],
      }));
      return created;
    },
    []
  );

  const updateResident = useCallback(
    (id: string, patch: Partial<Resident>, historyNote?: string, actor = 'Admin') => {
      const now = new Date().toISOString();
      setDb((prev) => ({
        ...prev,
        residents: prev.residents.map((r) =>
          r.id === id
            ? {
                ...r,
                ...patch,
                history: historyNote
                  ? [
                      ...r.history,
                      {
                        id: generateId('rh'),
                        date: now,
                        type: 'Catatan',
                        description: historyNote,
                        actor,
                      },
                    ]
                  : r.history,
              }
            : r
        ),
      }));
    },
    []
  );

  const addResidentNote = useCallback((id: string, note: string, actor: string) => {
    const now = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      residents: prev.residents.map((r) =>
        r.id === id
          ? {
              ...r,
              history: [
                ...r.history,
                {
                  id: generateId('rh'),
                  date: now,
                  type: 'Catatan',
                  description: note,
                  actor,
                },
              ],
            }
          : r
      ),
    }));
  }, []);

  const updateResidentStatus = useCallback(
    (
      id: string,
      status: ResidentStatus,
      note: string,
      actor: string,
      actualDepartureDate?: string
    ) => {
      const now = new Date().toISOString();
      setDb((prev) => ({
        ...prev,
        residents: prev.residents.map((r) =>
          r.id === id
            ? {
                ...r,
                status,
                actualDepartureDate:
                  status === 'Selesai Singgah'
                    ? actualDepartureDate || now.slice(0, 10)
                    : r.actualDepartureDate,
                history: [
                  ...r.history,
                  {
                    id: generateId('rh'),
                    date: now,
                    type: status === 'Selesai Singgah' ? 'Kepulangan' : 'Perubahan Status',
                    description: `Status diperbarui menjadi "${status}".${note ? ` ${note}` : ''}`,
                    actor,
                  },
                ],
              }
            : r
        ),
      }));
    },
    []
  );

  const deleteResident = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      residents: prev.residents.filter((r) => r.id !== id),
    }));
  }, []);

  const saveNews = useCallback((item: NewsItem) => {
    setDb((prev) => {
      const exists = prev.news.some((n) => n.id === item.id);
      return {
        ...prev,
        news: exists
          ? prev.news.map((n) => (n.id === item.id ? item : n))
          : [item, ...prev.news],
      };
    });
  }, []);

  const deleteNews = useCallback((id: string) => {
    setDb((prev) => ({ ...prev, news: prev.news.filter((n) => n.id !== id) }));
  }, []);

  const toggleNewsFeatured = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      news: prev.news.map((n) => (n.id === id ? { ...n, featured: !n.featured } : n)),
    }));
  }, []);

  const saveStory = useCallback((item: SurvivorStory) => {
    setDb((prev) => {
      const exists = prev.stories.some((s) => s.id === item.id);
      return {
        ...prev,
        stories: exists
          ? prev.stories.map((s) => (s.id === item.id ? item : s))
          : [item, ...prev.stories],
      };
    });
  }, []);

  const deleteStory = useCallback((id: string) => {
    setDb((prev) => ({ ...prev, stories: prev.stories.filter((s) => s.id !== id) }));
  }, []);

  const toggleStoryFeatured = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      stories: prev.stories.map((s) => (s.id === id ? { ...s, featured: !s.featured } : s)),
    }));
  }, []);

  const toggleStoryPublished = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      stories: prev.stories.map((s) =>
        s.id === id && s.consentApproved ? { ...s, published: !s.published } : s
      ),
    }));
  }, []);

  const saveDonation = useCallback((item: DonationTransaction) => {
    setDb((prev) => {
      const exists = prev.donations.some((d) => d.id === item.id);
      return {
        ...prev,
        donations: exists
          ? prev.donations.map((d) => (d.id === item.id ? item : d))
          : [item, ...prev.donations],
      };
    });
  }, []);

  const deleteDonation = useCallback((id: string) => {
    setDb((prev) => ({ ...prev, donations: prev.donations.filter((d) => d.id !== id) }));
  }, []);

  const saveNeed = useCallback((item: UrgentNeed) => {
    setDb((prev) => {
      const exists = prev.needs.some((n) => n.id === item.id);
      return {
        ...prev,
        needs: exists
          ? prev.needs.map((n) => (n.id === item.id ? item : n))
          : [item, ...prev.needs],
      };
    });
  }, []);

  const deleteNeed = useCallback((id: string) => {
    setDb((prev) => ({ ...prev, needs: prev.needs.filter((n) => n.id !== id) }));
  }, []);

  const toggleNeedFeatured = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      needs: prev.needs.map((n) => (n.id === id ? { ...n, featured: !n.featured } : n)),
    }));
  }, []);

  const toggleNeedFulfilled = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      needs: prev.needs.map((n) => (n.id === id ? { ...n, fulfilled: !n.fulfilled } : n)),
    }));
  }, []);

  const updateOrganization = useCallback((patch: Partial<OrganizationProfile>) => {
    setDb((prev) => ({
      ...prev,
      organization: { ...prev.organization, ...patch },
    }));
  }, []);

  const updateSettings = useCallback((settings: WebsiteSettings) => {
    setDb((prev) => ({
      ...prev,
      settings: { ...settings, updatedAt: new Date().toISOString() },
    }));
  }, []);

  const saveWhatsAppTemplate = useCallback((template: WhatsAppTemplate) => {
    setDb((prev) => {
      const exists = prev.whatsappTemplates.some((t) => t.id === template.id);
      return {
        ...prev,
        whatsappTemplates: exists
          ? prev.whatsappTemplates.map((t) => (t.id === template.id ? template : t))
          : [...prev.whatsappTemplates, template],
      };
    });
  }, []);

  const resetData = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setDb(SEED_DATABASE);
  }, []);

  const value = useMemo<DataContextValue>(
    () => ({
      db,
      publicNews,
      publicStories,
      publicNeeds,
      publicDonations,
      publicFinancialSummary,
      submitApplication,
      updateApplication,
      acceptApplication,
      rejectApplication,
      deleteApplication,
      addResident,
      updateResident,
      addResidentNote,
      updateResidentStatus,
      deleteResident,
      saveNews,
      deleteNews,
      toggleNewsFeatured,
      saveStory,
      deleteStory,
      toggleStoryFeatured,
      toggleStoryPublished,
      saveDonation,
      deleteDonation,
      saveNeed,
      deleteNeed,
      toggleNeedFeatured,
      toggleNeedFulfilled,
      updateOrganization,
      updateSettings,
      saveWhatsAppTemplate,
      resetData,
    }),
    [
      db,
      publicNews,
      publicStories,
      publicNeeds,
      publicDonations,
      publicFinancialSummary,
      submitApplication,
      updateApplication,
      acceptApplication,
      rejectApplication,
      deleteApplication,
      addResident,
      updateResident,
      addResidentNote,
      updateResidentStatus,
      deleteResident,
      saveNews,
      deleteNews,
      toggleNewsFeatured,
      saveStory,
      deleteStory,
      toggleStoryFeatured,
      toggleStoryPublished,
      saveDonation,
      deleteDonation,
      saveNeed,
      deleteNeed,
      toggleNeedFeatured,
      toggleNeedFulfilled,
      updateOrganization,
      updateSettings,
      saveWhatsAppTemplate,
      resetData,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
