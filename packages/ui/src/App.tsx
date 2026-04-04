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
import { Navigation } from './components/Navigation';
import { DashboardLayout } from './components/DashboardLayout';
import { RequireAuth } from './components/RequireAuth';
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
          </Routes>
        </ErrorBoundary>
      </main>
    </BrowserRouter>
  );
}

export default App;
