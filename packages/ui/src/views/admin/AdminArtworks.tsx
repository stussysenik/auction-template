/**
 * AdminArtworks -- artwork moderation table for admins (/admin/artworks).
 *
 * Fetches all artworks and allows client-side filtering by status.
 * Admins can force-archive non-archived artworks via ConfirmDialog.
 */
import { useState, useEffect } from "react";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { MOCK_ADMIN_ARTWORKS, delay } from "../../lib/mock";
import styles from "./AdminArtworks.module.css";

// -- Types -------------------------------------------------------------------

type ArtworkStatus = "draft" | "listed" | "sold" | "archived";
type FilterStatus = "all" | ArtworkStatus;

interface Artwork {
  id: number;
  title: string;
  status: ArtworkStatus;
  auction_mode: string;
  starting_price_cents: number;
  created_at: string;
  artist: { name: string };
}

// -- Helpers -----------------------------------------------------------------

function formatCents(cents: number): string {
  return (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// -- Filter bar --------------------------------------------------------------

const FILTER_OPTIONS: { label: string; value: FilterStatus }[] = [
  { label: "All", value: "all" },
  { label: "Draft", value: "draft" },
  { label: "Listed", value: "listed" },
  { label: "Sold", value: "sold" },
  { label: "Archived", value: "archived" },
];

interface FilterBarProps {
  active: FilterStatus;
  onChange: (status: FilterStatus) => void;
}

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

// -- Main component ----------------------------------------------------------

export function AdminArtworks() {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(true);
  const error: string | null = null; // Mock fallback replaces error display
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [archiveTarget, setArchiveTarget] = useState<Artwork | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/admin/artworks", { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<Artwork[]>;
      })
      .then((data) => {
        if (!cancelled) setArtworks(data);
      })
      .catch(async () => {
        if (!cancelled) {
          await delay();
          if (!cancelled) setArtworks(MOCK_ADMIN_ARTWORKS);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filtered =
    filter === "all" ? artworks : artworks.filter((a) => a.status === filter);

  function openArchiveConfirm(artwork: Artwork) {
    setActionError(null);
    setArchiveTarget(artwork);
  }

  async function handleConfirmArchive() {
    if (!archiveTarget) return;

    try {
      const res = await fetch(
        `/api/admin/artworks/${archiveTarget.id}/force-archive`,
        { method: "POST", credentials: "include" },
      );
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
      }
      setArtworks((prev) =>
        prev.map((a) =>
          a.id === archiveTarget.id ? { ...a, status: "archived" as const } : a,
        ),
      );
      setArchiveTarget(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Archive failed");
    }
  }

  function handleCancelArchive() {
    setArchiveTarget(null);
    setActionError(null);
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Artworks</h1>

      <FilterBar active={filter} onChange={setFilter} />

      {loading ? (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Title</th>
                <th className={styles.th}>Artist</th>
                <th className={styles.th}>Status</th>
                <th className={styles.th}>Mode</th>
                <th className={styles.th}>Price</th>
                <th className={styles.th}>Created</th>
                <th className={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 4 }).map((_, i) => (
                <tr key={i} className={styles.rowSkeleton}>
                  {Array.from({ length: 7 }).map((__, j) => (
                    <td key={j} className={styles.td}>
                      <div
                        className="skeleton"
                        style={{ height: "1rem", width: "80%", borderRadius: "var(--radius-sm)" }}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : error ? (
        <p className={styles.errorState}>{error}</p>
      ) : filtered.length === 0 ? (
        <p className={styles.emptyState}>
          {filter === "all" ? "No artworks found." : `No ${filter} artworks.`}
        </p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Title</th>
                <th className={styles.th}>Artist</th>
                <th className={styles.th}>Status</th>
                <th className={styles.th}>Mode</th>
                <th className={styles.th}>Price</th>
                <th className={styles.th}>Created</th>
                <th className={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((artwork) => (
                <tr key={artwork.id} className={styles.row}>
                  <td className={styles.td}>{artwork.title}</td>
                  <td className={styles.td}>{artwork.artist.name}</td>
                  <td className={styles.td}>
                    <span
                      className={`${styles.badge} ${styles[`badge_${artwork.status}`] ?? ""}`}
                    >
                      {artwork.status}
                    </span>
                  </td>
                  <td className={styles.td}>{artwork.auction_mode}</td>
                  <td className={`${styles.td} ${styles.tdMono}`}>
                    {formatCents(artwork.starting_price_cents)}
                  </td>
                  <td className={styles.td}>{formatDate(artwork.created_at)}</td>
                  <td className={styles.td}>
                    {artwork.status !== "archived" && (
                      <button
                        className={`${styles.actionBtn} ${styles.actionBtnDanger}`}
                        onClick={() => openArchiveConfirm(artwork)}
                      >
                        Archive
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {actionError && <p className={styles.errorState}>{actionError}</p>}

      <ConfirmDialog
        open={archiveTarget !== null}
        title="Force Archive Artwork"
        message={`Are you sure you want to archive "${archiveTarget?.title ?? ""}"? This action cannot be undone.`}
        onConfirm={handleConfirmArchive}
        onCancel={handleCancelArchive}
        variant="danger"
        confirmLabel="Archive"
      />
    </div>
  );
}
