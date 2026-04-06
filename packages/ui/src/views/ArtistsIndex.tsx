import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArtistCard, ArtistCardSkeleton } from '../components/ArtistCard';
import { MOCK_ARTISTS, delay } from '../lib/mock';
import { navigateWithTransition } from '../lib/navigation';
import { api } from '../lib/api';
import styles from './ArtistsIndex.module.css';

export function ArtistsIndex() {
  const [artists, setArtists] = useState<typeof MOCK_ARTISTS>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    (api.artists.list() as Promise<typeof MOCK_ARTISTS>)
      .then((data) => { if (!cancelled) setArtists(data); })
      .catch(async () => {
        await delay();
        if (!cancelled) setArtists(MOCK_ARTISTS);
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Artists</h1>
      </header>
      {loading ? (
        <div className={styles.grid}>
          {Array.from({ length: 4 }, (_, i) => <ArtistCardSkeleton key={i} />)}
        </div>
      ) : artists.length === 0 ? (
        <p className={styles.empty}>No artists found.</p>
      ) : (
        <div className={styles.grid}>
          {artists.map((artist) => (
            <ArtistCard
              key={artist.id}
              artist={artist}
              onClick={() => navigateWithTransition(navigate, `/artists/${artist.slug}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
