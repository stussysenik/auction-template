import { useState, type MouseEvent } from 'react';
import styles from './ArtworkCard.module.css';

export interface ArtworkSummary {
  id: number;
  title: string;
  artist_name: string;
  image_url: string;
  current_price: number | null;
  status: 'upcoming' | 'active' | 'sold' | 'unsold';
}

interface ArtworkCardProps {
  artwork?: ArtworkSummary;
  skeleton?: boolean;
  onClick?: (e: MouseEvent) => void;
}

const STATUS_LABELS: Record<string, string> = {
  upcoming: 'Upcoming',
  active: 'Live',
  sold: 'Sold',
  unsold: 'Unsold',
};

export function ArtworkCard({ artwork, skeleton, onClick }: ArtworkCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);

  if (skeleton || !artwork) {
    return (
      <div className={styles.card}>
        <div className={`${styles.imageContainer} skeleton`} />
        <div className={styles.info}>
          <div className={`${styles.titleSkeleton} skeleton`} />
          <div className={`${styles.artistSkeleton} skeleton`} />
        </div>
      </div>
    );
  }

  return (
    <article className={styles.card} onClick={onClick} role="button" tabIndex={0}>
      <div className={styles.imageContainer}>
        {!imageLoaded && <div className={`${styles.imagePlaceholder} skeleton`} />}
        <img
          src={artwork.image_url}
          alt={artwork.title}
          className={`${styles.image} ${imageLoaded ? styles.imageVisible : ''}`}
          loading="lazy"
          onLoad={() => setImageLoaded(true)}
        />
        <span className={`${styles.badge} ${styles[`badge_${artwork.status}`]}`}>
          {STATUS_LABELS[artwork.status] || artwork.status}
        </span>
      </div>
      <div className={styles.info}>
        <h3 className={styles.title}>{artwork.title}</h3>
        <p className={styles.artist}>{artwork.artist_name}</p>
        {artwork.current_price != null && (
          <p className={styles.price}>
            ${artwork.current_price.toLocaleString()}
          </p>
        )}
      </div>
    </article>
  );
}
