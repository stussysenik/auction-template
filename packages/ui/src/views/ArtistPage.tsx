import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { GalleryGrid } from '../components/GalleryGrid';
import { Button } from '../primitives/Button';
import { api } from '../lib/api';
import { navigateWithTransition } from '../lib/navigation';
import type { ArtworkSummary } from '../components/ArtworkCard';
import styles from './ArtistPage.module.css';

type StatusFilter = 'all' | 'active' | 'upcoming' | 'sold';

interface ArtistFull {
  id: number;
  name: string;
  slug: string;
  bio: string;
  nationality: string;
  artworks: ArtworkSummary[];
}

const FILTERS: { label: string; value: StatusFilter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Upcoming', value: 'upcoming' },
  { label: 'Sold', value: 'sold' },
];

export function ArtistPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [artist, setArtist] = useState<ArtistFull | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<StatusFilter>('all');

  useEffect(() => {
    if (!slug) return;
    setLoading(true);

    // The slug is used to look up the artist; the API will resolve it
    (api.artists.get(slug as unknown as number) as Promise<ArtistFull>)
      .then(setArtist)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

  const filteredArtworks =
    artist?.artworks.filter((a) => filter === 'all' || a.status === filter) ?? [];

  const handleArtworkClick = (id: number) => {
    navigateWithTransition(navigate, `/artworks/${id}`);
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={`${styles.nameSkeleton} skeleton`} />
          <div className={`${styles.bioSkeleton} skeleton`} />
        </div>
        <GalleryGrid artworks={[]} loading />
      </div>
    );
  }

  if (!artist) {
    return (
      <div className={styles.container}>
        <p>Artist not found.</p>
        <Button variant="secondary" onClick={() => navigateWithTransition(navigate, '/')}>
          Back to Gallery
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <nav className={styles.breadcrumb}>
        <Button variant="ghost" onClick={() => navigateWithTransition(navigate, '/')}>
          Gallery
        </Button>
        <span className={styles.separator}>/</span>
        <span>{artist.name}</span>
      </nav>

      <header className={styles.header}>
        <h1 className={styles.name}>{artist.name}</h1>
        {artist.nationality && (
          <p className={styles.nationality}>{artist.nationality}</p>
        )}
        {artist.bio && <p className={styles.bio}>{artist.bio}</p>}
      </header>

      <div className={styles.filters}>
        {FILTERS.map((f) => (
          <Button
            key={f.value}
            variant={filter === f.value ? 'primary' : 'secondary'}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </Button>
        ))}
      </div>

      <GalleryGrid artworks={filteredArtworks} onArtworkClick={handleArtworkClick} />
    </div>
  );
}
