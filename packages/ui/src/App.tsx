import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ConfigProvider, useConfig } from './lib/config';
import { Gallery } from './views/Gallery';
import { ArtworkDetail } from './views/ArtworkDetail';
import { AuctionPage } from './views/AuctionPage';
import { ArtistPage } from './views/ArtistPage';
import { LoginPage } from './views/LoginPage';
import { ArtistsIndex } from './views/ArtistsIndex';
import { DashboardOverview } from './views/DashboardOverview';
import { ArtworkManagement } from './views/ArtworkManagement';
import { ArtworkCreateForm } from './views/ArtworkCreateForm';
import { ArtworkEditForm } from './views/ArtworkEditForm';
import { ProfileEditor } from './views/ProfileEditor';
import { PaymentHistory } from './views/PaymentHistory';
import { AdminOverview } from './views/admin/AdminOverview';
import { AdminArtists } from './views/admin/AdminArtists';
import { AdminArtworks } from './views/admin/AdminArtworks';
import { AdminAuctions } from './views/admin/AdminAuctions';
import { AdminUsers } from './views/admin/AdminUsers';
import { AdminThemeSettings } from './views/admin/AdminThemeSettings';
import { Navigation } from './components/Navigation';
import { DashboardLayout } from './components/DashboardLayout';
import { AdminLayout } from './components/AdminLayout';
import { RequireAuth } from './components/RequireAuth';
import { RequireAdmin } from './components/RequireAdmin';
import { ErrorBoundary } from './components/ErrorBoundary';

/**
 * Inner app shell — rendered inside ConfigProvider so useConfig() is available.
 * Feature flags from site.json control which routes are registered.
 */
function AppShell() {
  const { config } = useConfig();
  const { payments_enabled } = config.features;

  return (
    <BrowserRouter>
      <Navigation />
      <main>
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<Gallery />} />
            <Route path="/artworks/:id" element={<ArtworkDetail />} />
            <Route path="/auctions/:id" element={<AuctionPage />} />
            <Route path="/artists" element={<ArtistsIndex />} />
            <Route path="/artists/:slug" element={<ArtistPage />} />
            <Route path="/login" element={<LoginPage />} />

            {/* Dashboard — requires an authenticated artist */}
            <Route
              element={
                <RequireAuth>
                  <DashboardLayout />
                </RequireAuth>
              }
            >
              <Route path="/dashboard" element={<DashboardOverview />} />
              <Route path="/dashboard/artworks" element={<ArtworkManagement />} />
              <Route path="/dashboard/artworks/new" element={<ArtworkCreateForm />} />
              <Route path="/dashboard/artworks/:id/edit" element={<ArtworkEditForm />} />
              {payments_enabled && (
                <Route path="/dashboard/payments" element={<PaymentHistory />} />
              )}
              <Route path="/dashboard/profile" element={<ProfileEditor />} />
            </Route>

            {/* Admin — requires role === "admin" */}
            <Route
              element={
                <RequireAdmin>
                  <AdminLayout />
                </RequireAdmin>
              }
            >
              <Route path="/admin" element={<AdminOverview />} />
              <Route path="/admin/artists" element={<AdminArtists />} />
              <Route path="/admin/artworks" element={<AdminArtworks />} />
              <Route path="/admin/auctions" element={<AdminAuctions />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/theme" element={<AdminThemeSettings />} />
            </Route>
          </Routes>
        </ErrorBoundary>
      </main>
    </BrowserRouter>
  );
}

function App() {
  return (
    <ConfigProvider>
      <AppShell />
    </ConfigProvider>
  );
}

export default App;
