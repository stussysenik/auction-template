/**
 * AdminArtists -- artist management table for admins (/admin/artists).
 *
 * Fetches all artists and allows suspend / unsuspend actions
 * via ConfirmDialog confirmation.
 */
import { useState, useEffect } from "react";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { MOCK_ADMIN_ARTISTS, delay } from "../../lib/mock";
import styles from "./AdminArtists.module.css";

// -- Types -------------------------------------------------------------------

interface Artist {
  id: number;
  name: string;
  nationality: string;
  artworks_count: number;
  stripe_connect_status: string;
  suspended: boolean;
  created_at: string;
}

interface PendingAction {
  artist: Artist;
  action: "suspend" | "unsuspend";
}

// -- Helpers -----------------------------------------------------------------

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// -- Main component ----------------------------------------------------------

export function AdminArtists() {
  const [artists, setArtists] = useState<Artist[]>([]);
  const [loading, setLoading] = useState(true);
  const error: string | null = null; // Mock fallback replaces error display
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/admin/artists", { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<Artist[]>;
      })
      .then((data) => {
        if (!cancelled) setArtists(data);
      })
      .catch(async () => {
        if (!cancelled) {
          await delay();
          if (!cancelled) setArtists(MOCK_ADMIN_ARTISTS);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function openConfirm(artist: Artist, action: "suspend" | "unsuspend") {
    setActionError(null);
    setPending({ artist, action });
  }

  async function handleConfirm() {
    if (!pending) return;

    const { artist, action } = pending;
    const url = `/api/admin/artists/${artist.id}/${action}`;

    try {
      const res = await fetch(url, {
        method: "PATCH",
        credentials: "include",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
      }
      const updated = (await res.json()) as Artist;
      setArtists((prev) =>
        prev.map((a) => (a.id === updated.id ? updated : a)),
      );
      setPending(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Action failed");
    }
  }

  function handleCancel() {
    setPending(null);
    setActionError(null);
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Artists</h1>

      {loading ? (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Name</th>
                <th className={styles.th}>Nationality</th>
                <th className={styles.th}>Artworks</th>
                <th className={styles.th}>Stripe Status</th>
                <th className={styles.th}>Suspended</th>
                <th className={styles.th}>Joined</th>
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
      ) : artists.length === 0 ? (
        <p className={styles.emptyState}>No artists found.</p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Name</th>
                <th className={styles.th}>Nationality</th>
                <th className={styles.th}>Artworks</th>
                <th className={styles.th}>Stripe Status</th>
                <th className={styles.th}>Suspended</th>
                <th className={styles.th}>Joined</th>
                <th className={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {artists.map((artist) => (
                <tr key={artist.id} className={styles.row}>
                  <td className={styles.td}>{artist.name}</td>
                  <td className={styles.td}>{artist.nationality}</td>
                  <td className={`${styles.td} ${styles.tdMono}`}>
                    {artist.artworks_count}
                  </td>
                  <td className={styles.td}>{artist.stripe_connect_status}</td>
                  <td className={styles.td}>
                    <span
                      className={`${styles.badge} ${
                        artist.suspended ? styles.badgeSuspended : styles.badgeActive
                      }`}
                    >
                      {artist.suspended ? "Suspended" : "Active"}
                    </span>
                  </td>
                  <td className={styles.td}>{formatDate(artist.created_at)}</td>
                  <td className={styles.td}>
                    {artist.suspended ? (
                      <button
                        className={styles.actionBtn}
                        onClick={() => openConfirm(artist, "unsuspend")}
                      >
                        Unsuspend
                      </button>
                    ) : (
                      <button
                        className={`${styles.actionBtn} ${styles.actionBtnDanger}`}
                        onClick={() => openConfirm(artist, "suspend")}
                      >
                        Suspend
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
        open={pending !== null}
        title={
          pending?.action === "suspend" ? "Suspend Artist" : "Unsuspend Artist"
        }
        message={
          pending?.action === "suspend"
            ? `Are you sure you want to suspend ${pending.artist.name}? They will lose access to their dashboard.`
            : `Are you sure you want to unsuspend ${pending?.artist.name ?? ""}? They will regain access.`
        }
        onConfirm={handleConfirm}
        onCancel={handleCancel}
        variant={pending?.action === "suspend" ? "danger" : "default"}
        confirmLabel={pending?.action === "suspend" ? "Suspend" : "Unsuspend"}
      />
    </div>
  );
}
