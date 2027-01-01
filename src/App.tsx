import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DataProvider, useData } from './context/DataContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { AdminLayout } from './components/layout/AdminLayout';
import { HomepageSettings } from './types';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { ProgramsPage } from './pages/public/ProgramsPage';
import { NewsListPage, NewsDetailPage } from './pages/public/NewsPage';
import { StoriesListPage, StoryDetailPage } from './pages/public/StoriesPage';
import { DonationTransparencyPage } from './pages/public/DonationTransparencyPage';
import { StayApplicationPage } from './pages/public/StayApplicationPage';

// Admin Pages
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { ApplicationsPage } from './pages/admin/ApplicationsPage';
import { ResidentsPage } from './pages/admin/ResidentsPage';
import { NewsAdminPage } from './pages/admin/NewsAdminPage';
import { StoriesAdminPage } from './pages/admin/StoriesAdminPage';
import { DonationsAdminPage } from './pages/admin/DonationsAdminPage';
import { NeedsAdminPage } from './pages/admin/NeedsAdminPage';
import { ContentCmsPage } from './pages/admin/ContentCmsPage';
import { WebsiteSettingsPage } from './pages/admin/WebsiteSettingsPage';
import { WhatsAppTemplatesPage } from './pages/admin/WhatsAppTemplatesPage';

const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  if (!currentUser) {
    return <Navigate to="/admin/login" replace />;
  }
  return <>{children}</>;
};

const RequirePublicSection: React.FC<{
  visibilityKey: keyof Pick<
    HomepageSettings,
    'showPrograms' | 'showNews' | 'showStories' | 'showDonationPreview'
  >;
  children: React.ReactNode;
}> = ({ visibilityKey, children }) => {
  const { db } = useData();
  if (!db.settings.homepage[visibilityKey]) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
};

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <DataProvider>
          <AuthProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Website */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/tentang-kami" element={<AboutPage />} />
                  <Route
                    path="/program-fasilitas"
                    element={
                      <RequirePublicSection visibilityKey="showPrograms">
                        <ProgramsPage />
                      </RequirePublicSection>
                    }
                  />
                  <Route
                    path="/berita"
                    element={
                      <RequirePublicSection visibilityKey="showNews">
                        <NewsListPage />
                      </RequirePublicSection>
                    }
                  />
                  <Route
                    path="/berita/:slug"
                    element={
                      <RequirePublicSection visibilityKey="showNews">
                        <NewsDetailPage />
                      </RequirePublicSection>
                    }
                  />
                  <Route
                    path="/kisah-survivor"
                    element={
                      <RequirePublicSection visibilityKey="showStories">
                        <StoriesListPage />
                      </RequirePublicSection>
                    }
                  />
                  <Route
                    path="/kisah-survivor/:slug"
                    element={
                      <RequirePublicSection visibilityKey="showStories">
                        <StoryDetailPage />
                      </RequirePublicSection>
                    }
                  />
                  <Route
                    path="/transparansi-donasi"
                    element={
                      <RequirePublicSection visibilityKey="showDonationPreview">
                        <DonationTransparencyPage />
                      </RequirePublicSection>
                    }
                  />
                  <Route path="/ajukan-singgah" element={<StayApplicationPage />} />
                </Route>

                {/* Admin Authentication */}
                <Route path="/admin/login" element={<AdminLoginPage />} />

                {/* Admin Protected Interface (Single Admin Account) */}
                <Route
                  path="/admin"
                  element={
                    <RequireAuth>
                      <AdminLayout />
                    </RequireAuth>
                  }
                >
                  <Route index element={<AdminDashboardPage />} />
                  <Route path="pengajuan" element={<ApplicationsPage />} />
                  <Route path="penyinggah" element={<ResidentsPage />} />
                  <Route path="berita" element={<NewsAdminPage />} />
                  <Route path="kisah" element={<StoriesAdminPage />} />
                  <Route path="donasi" element={<DonationsAdminPage />} />
                  <Route path="kebutuhan" element={<NeedsAdminPage />} />
                  <Route path="konten" element={<ContentCmsPage />} />
                  <Route path="pengaturan" element={<WebsiteSettingsPage />} />
                  <Route path="whatsapp" element={<WhatsAppTemplatesPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        </DataProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
