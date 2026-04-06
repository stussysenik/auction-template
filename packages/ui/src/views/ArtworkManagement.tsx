/**
 * ArtworkManagement — lists all artworks for the authenticated artist.
 * Route: /dashboard/artworks
 *
 * Fetches the artist's artworks once and filters client-side by status.
 * Provides Publish, Archive, and Edit actions per artwork row.
 */
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { MOCK_DASHBOARD_ARTWORKS, delay } from "../lib/mock";
import styles from "./ArtworkManagement.module.css";

// ── Types ────────────────────────────────────────────────────────────────────

interface ArtworkImage {
  id: number;
  url: string;
  position: number;
  alt_text: string;
}

interface Artwork {
  id: number;
  title: string;
  status: "draft" | "listed" | "sold" | "archived";
  starting_price_cents: number;
  medium: string;
  auction_mode: string;
  artwork_images: ArtworkImage[];
}

type FilterStatus = "all" | "draft" | "listed" | "sold" | "archived";

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatCents(cents: number): string {
  return (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

/** Returns the first image URL or undefined if none exist. */
function firstImageUrl(artwork: Artwork): string | undefined {
  const sorted = [...artwork.artwork_images].sort(
    (a, b) => a.position - b.position,
  );
  return sorted[0]?.url;
}

// ── Sub-components ────────────────────────────────────────────────────────────

interface FilterBarProps {
  active: FilterStatus;
  onChange: (status: FilterStatus) => void;
}

const FILTER_OPTIONS: { label: string; value: FilterStatus }[] = [
  { label: "All", value: "all" },
  { label: "Draft", value: "draft" },
  { label: "Listed", value: "listed" },
  { label: "Sold", value: "sold" },
  { label: "Archived", value: "archived" },
];

function FilterBar({ active, onChange }: FilterBarProps) {
  return (
    <div className={styles.filterBar} role="group" aria-label="Filter artworks">
      {FILTER_OPTIONS.map(({ label, value }) => (
        <button
          key={value}
          className={`${styles.filterBtn} ${active === value ? styles.filterBtnActive : ""}`}
          onClick={() => onChange(value)}
          aria-pressed={active === value}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

interface StatusBadgeProps {
  status: Artwork["status"];
}

function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[`badge_${status}`]}`}>
      {status}
    </span>
  );
}

interface ArtworkRowProps {
  artwork: Artwork;
  onStatusChange: (id: number, newStatus: Artwork["status"]) => void;
}

function ArtworkRow({ artwork, onStatusChange }: ArtworkRowProps) {
  const [publishing, setPublishing] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [rowError, setRowError] = useState<string | null>(null);

  const thumbnailUrl = firstImageUrl(artwork);

  async function handlePublish() {
    setPublishing(true);
    setRowError(null);
    try {
      const res = await fetch(`/api/artworks/${artwork.id}/publish`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
      }
      onStatusChange(artwork.id, "listed");
    } catch (err) {
      setRowError(err instanceof Error ? err.message : "Failed to publish");
    } finally {
      setPublishing(false);
    }
  }

  async function handleArchive() {
    setArchiving(true);
    setRowError(null);
    try {
      const res = await fetch(`/api/artworks/${artwork.id}/archive`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
      }
      onStatusChange(artwork.id, "archived");
    } catch (err) {
      setRowError(err instanceof Error ? err.message : "Failed to archive");
    } finally {
      setArchiving(false);
    }
  }

  return (
    <li className={styles.row}>
      {/* Thumbnail */}
      <div className={styles.thumbnail} aria-hidden="true">
        {thumbnailUrl ? (
          <img src={thumbnailUrl} alt={artwork.title} className={styles.thumbnailImg} />
        ) : (
          <div className={styles.thumbnailPlaceholder} />
        )}
      </div>

      {/* Title + error */}
      <div className={styles.rowMain}>
        <span className={styles.rowTitle}>{artwork.title}</span>
        {rowError && <span className={styles.rowError}>{rowError}</span>}
      </div>

      {/* Status */}
      <StatusBadge status={artwork.status} />

      {/* Price */}
      <span className={styles.rowPrice}>
        {formatCents(artwork.starting_price_cents)}
      </span>

      {/* Actions */}
      <div className={styles.rowActions}>
        {artwork.status === "draft" && (
          <button
            className={styles.actionBtn}
            onClick={handlePublish}
            disabled={publishing}
            aria-label={`Publish ${artwork.title}`}
          >
            {publishing ? "Publishing…" : "Publish"}
          </button>
        )}
        {artwork.status === "listed" && (
          <button
            className={`${styles.actionBtn} ${styles.actionBtnDanger}`}
            onClick={handleArchive}
            disabled={archiving}
            aria-label={`Archive ${artwork.title}`}
          >
            {archiving ? "Archiving…" : "Archive"}
          </button>
        )}
        <Link
          to={`/dashboard/artworks/${artwork.id}/edit`}
          className={styles.actionLink}
          aria-label={`Edit ${artwork.title}`}
        >
          Edit
        </Link>
      </div>
    </li>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export function ArtworkManagement() {
  const { user, loading: userLoading } = useCurrentUser();
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterStatus>("all");

  // Fetch once we have the artist ID
  useEffect(() => {
    const artistId = user?.artist?.id;
    if (!artistId) return;

    let cancelled = false;
    setFetchLoading(true);
    setFetchError(null);

    fetch(`/api/artworks?artist_id=${artistId}`, { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<Artwork[]>;
      })
      .then((data) => {
        if (!cancelled) setArtworks(data);
      })
      .catch(async () => {
        await delay();
        if (!cancelled) setArtworks(MOCK_DASHBOARD_ARTWORKS as Artwork[]);
      })
      .finally(() => {
        if (!cancelled) setFetchLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user?.artist?.id]);

  /** Update a single artwork's status in local state — no refetch needed. */
  function handleStatusChange(id: number, newStatus: Artwork["status"]) {
    setArtworks((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a)),
    );
  }

  const filtered =
    filter === "all" ? artworks : artworks.filter((a) => a.status === filter);

  const isLoading = userLoading || fetchLoading;

  return (
    <div className={styles.page}>
      {/* ── Header ── */}
      <div className={styles.header}>
        <h1 className={styles.heading}>Artworks</h1>
        <Link to="/dashboard/artworks/new" className={styles.newBtn}>
          + New Artwork
        </Link>
      </div>

      {/* ── Filters ── */}
      <FilterBar active={filter} onChange={setFilter} />

      {/* ── Body ── */}
      {isLoading ? (
        <ul className={styles.list} aria-label="Loading artworks">
          {Array.from({ length: 4 }).map((_, i) => (
            <li key={i} className={`${styles.row} ${styles.rowSkeleton}`}>
              <div className={`${styles.thumbnail} skeleton`} />
              <div className={styles.rowMain}>
                <div className="skeleton" style={{ height: "1rem", width: "55%", borderRadius: "var(--radius-sm)" }} />
              </div>
              <div className="skeleton" style={{ height: "1.25rem", width: "4rem", borderRadius: "var(--radius-sm)" }} />
              <div className="skeleton" style={{ height: "1rem", width: "4rem", borderRadius: "var(--radius-sm)" }} />
              <div className={styles.rowActions}>
                <div className="skeleton" style={{ height: "2rem", width: "5rem", borderRadius: "var(--radius-md)" }} />
              </div>
            </li>
          ))}
        </ul>
      ) : fetchError ? (
        <p className={styles.errorState}>{fetchError}</p>
      ) : !user?.artist ? (
        <p className={styles.emptyState}>
          No artist profile found for this account.
        </p>
      ) : filtered.length === 0 ? (
        <p className={styles.emptyState}>
          {filter === "all" ? (
            <>
              No artworks yet.{" "}
              <Link to="/dashboard/artworks/new" className={styles.emptyLink}>
                Create your first listing
              </Link>
            </>
          ) : (
            `No ${filter} artworks.`
          )}
        </p>
      ) : (
        <ul className={styles.list} aria-label="Artwork list">
          {filtered.map((artwork) => (
            <ArtworkRow
              key={artwork.id}
              artwork={artwork}
              onStatusChange={handleStatusChange}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
