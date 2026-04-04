import styles from './GalleryGrid.module.css';
import { ArtworkCard, type ArtworkSummary } from './ArtworkCard';

interface GalleryGridProps {
  artworks: ArtworkSummary[];
  loading?: boolean;
  onArtworkClick?: (id: number) => void;
}

export function GalleryGrid({ artworks, loading, onArtworkClick }: GalleryGridProps) {
  if (loading) {
    return (
      <div className={styles.grid}>
        {Array.from({ length: 6 }).map((_, i) => (
          <ArtworkCard key={i} skeleton />
        ))}
      </div>
    );
  }

  return (
    <div className={styles.grid}>
      {artworks.map((artwork) => (
        <ArtworkCard
          key={artwork.id}
          artwork={artwork}
          onClick={() => onArtworkClick?.(artwork.id)}
        />
      ))}
    </div>
  );
}
