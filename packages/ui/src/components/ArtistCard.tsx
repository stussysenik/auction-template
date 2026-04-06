import styles from './ArtistCard.module.css';

interface ArtistCardProps {
  artist: {
    id: number;
    name: string;
    slug: string;
    nationality?: string;
    artworks?: { length: number } | unknown[];
    profile_image_url?: string;
  };
  onClick?: () => void;
}

export function ArtistCard({ artist, onClick }: ArtistCardProps) {
  const artworkCount = Array.isArray(artist.artworks) ? artist.artworks.length : 0;
  return (
    <div className={styles.card} role="button" tabIndex={0} onClick={onClick}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.(); } }}>
      <div className={styles.imageContainer}>
        {artist.profile_image_url ? (
          <img src={artist.profile_image_url} alt={artist.name} className={styles.image} />
        ) : (
          <span className={styles.placeholder}>{artist.name.charAt(0)}</span>
        )}
      </div>
      <div className={styles.info}>
        <h3 className={styles.name}>{artist.name}</h3>
        <div className={styles.meta}>
          {artist.nationality && <span className={styles.nationality}>{artist.nationality}</span>}
          <span className={styles.count}>{artworkCount} works</span>
        </div>
      </div>
    </div>
  );
}

export function ArtistCardSkeleton() {
  return (
    <div className={styles.skeletonCard}>
      <div className={`${styles.skeletonImage} ${styles.skeleton}`} />
      <div style={{ padding: 'var(--space-md)' }}>
        <div className={`${styles.skeletonText} ${styles.skeleton}`} style={{ width: '60%' }} />
        <div className={`${styles.skeletonText} ${styles.skeleton}`} style={{ width: '40%' }} />
      </div>
    </div>
  );
}
