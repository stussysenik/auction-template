import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Gallery } from './views/Gallery';
import { ArtworkDetail } from './views/ArtworkDetail';
import { AuctionRoomView } from './views/AuctionRoomView';
import { ArtistPage } from './views/ArtistPage';
import { DashboardOverview } from './views/DashboardOverview';
import { ArtworkManagement } from './views/ArtworkManagement';
import { ArtworkCreateForm } from './views/ArtworkCreateForm';
import { ArtworkEditForm } from './views/ArtworkEditForm';
import { ProfileEditor } from './views/ProfileEditor';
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

function App() {
  return (
    <BrowserRouter>
      <Navigation />
      <main>
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<Gallery />} />
            <Route path="/artworks/:id" element={<ArtworkDetail />} />
            <Route path="/auctions/:id" element={<AuctionRoomView />} />
            <Route path="/artists/:slug" element={<ArtistPage />} />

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

export default App;
