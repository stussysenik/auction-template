import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Gallery } from './views/Gallery';
import { ArtworkDetail } from './views/ArtworkDetail';
import { AuctionRoomView } from './views/AuctionRoomView';
import { ArtistPage } from './views/ArtistPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Gallery />} />
        <Route path="/artworks/:id" element={<ArtworkDetail />} />
        <Route path="/auctions/:id" element={<AuctionRoomView />} />
        <Route path="/artists/:slug" element={<ArtistPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
