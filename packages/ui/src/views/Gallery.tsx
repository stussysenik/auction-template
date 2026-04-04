import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GalleryGrid } from '../components/GalleryGrid';
import { api } from '../lib/api';
import { navigateWithTransition } from '../lib/navigation';
import type { ArtworkSummary } from '../components/ArtworkCard';
import styles from './Gallery.module.css';

/**
 * Gallery view -- the home page of the auction platform.
 * Fetches and displays all artworks in a responsive grid.
 */
export function Gallery() {
  const navigate = useNavigate();
  const [artworks, setArtworks] = useState<ArtworkSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (api.artworks.list() as Promise<ArtworkSummary[]>)
      .then(setArtworks)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleArtworkClick = (id: number) => {
    navigateWithTransition(navigate, `/artworks/${id}`);
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Gallery</h1>
      </header>
      <GalleryGrid
        artworks={artworks}
        loading={loading}
        onArtworkClick={handleArtworkClick}
      />
    </div>
  );
}
