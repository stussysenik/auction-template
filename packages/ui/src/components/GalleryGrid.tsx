import { useMemo } from 'react';
import styles from './GalleryGrid.module.css';
import { ArtworkCard, type ArtworkSummary } from './ArtworkCard';
import { prepare, layout } from '../lib/pretext';

/**
 * Font configuration that mirrors the ArtworkCard CSS tokens.
 * Used by Pretext to measure text heights before DOM insertion,
 * eliminating layout shift when card text wraps to multiple lines.
 */
const CARD_TITLE_FONT_FAMILY = 'system-ui, sans-serif';
const CARD_TITLE_FONT_SIZE = 16;   // --text-base
const CARD_ARTIST_FONT_SIZE = 14;  // --text-sm

/**
 * Approximate card content width (px) used for Pretext measurement.
 * This accounts for the card padding (--space-md ~16px each side).
 * A typical card in the grid is ~280px wide, minus 32px padding = 248px.
 * The exact value doesn't need to be perfect — it just needs to be close
 * enough to prevent visible CLS. The CSS min-height fallback catches edge cases.
 */
const ESTIMATED_CARD_CONTENT_WIDTH = 248;

/** Fallback min-height when Pretext returns 0 or fails (--space-xl = 32px) */
const FALLBACK_TEXT_HEIGHT = 32;

interface GalleryGridProps {
  artworks: ArtworkSummary[];
  loading?: boolean;
  onArtworkClick?: (id: number) => void;
}

export function GalleryGrid({ artworks, loading, onArtworkClick }: GalleryGridProps) {
  /**
   * Pre-compute text block heights for every card using canvas measurement.
   * This runs once when the artworks array changes and produces a Map of
   * artwork id -> computed height in pixels. The height is applied as a
   * CSS custom property so the browser can reserve space before paint.
   */
  const textHeights = useMemo(() => {
    const heights = new Map<number, number>();
    for (const artwork of artworks) {
      try {
        const titlePrep = prepare(artwork.title, CARD_TITLE_FONT_FAMILY, CARD_TITLE_FONT_SIZE);
        const artistPrep = prepare(artwork.artist_name, CARD_TITLE_FONT_FAMILY, CARD_ARTIST_FONT_SIZE);

        const titleHeight = layout(titlePrep, ESTIMATED_CARD_CONTENT_WIDTH);
        const artistHeight = layout(artistPrep, ESTIMATED_CARD_CONTENT_WIDTH);

        const totalHeight = titleHeight + artistHeight;
        heights.set(artwork.id, totalHeight > 0 ? totalHeight : FALLBACK_TEXT_HEIGHT);
      } catch {
        heights.set(artwork.id, FALLBACK_TEXT_HEIGHT);
      }
    }
    return heights;
  }, [artworks]);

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
        <div
          key={artwork.id}
          style={{
            '--card-text-height': `${textHeights.get(artwork.id) ?? FALLBACK_TEXT_HEIGHT}px`,
          } as React.CSSProperties}
        >
          <ArtworkCard
            artwork={artwork}
            onClick={() => onArtworkClick?.(artwork.id)}
          />
        </div>
      ))}
    </div>
  );
}
