import { useMemo } from 'react';
import { Button } from '../primitives/Button';
import { InventoryIndicator } from './InventoryIndicator';
import styles from './DropRoom.module.css';

export interface DropRoomProps {
  artworkTitle: string;
  status: string;
  startsAt: string | null; // ISO datetime
  inventoryCount: number;
  queuePosition: number | null;
  queueSize: number;
  onJoinQueue?: () => void;
  onClaim?: () => void;
  claimLoading?: boolean;
  claimError?: string | null;
}

/**
 * DropRoom renders two states driven by `status`:
 *
 * - **Waiting room** (`status === "scheduled"`): shows a countdown to `startsAt`,
 *   a queue-join button, and the user's position + total queue size once joined.
 *
 * - **Live room** (`status === "active"`): shows a "Claim" button, the remaining
 *   inventory via InventoryIndicator, and a sold-out state when inventory hits 0.
 */
export function DropRoom({
  artworkTitle,
  status,
  startsAt,
  inventoryCount,
  queuePosition,
  queueSize,
  onJoinQueue,
  onClaim,
  claimLoading,
  claimError,
}: DropRoomProps) {
  const isScheduled = status === 'scheduled';
  const isActive = status === 'active';
  const isSoldOut = inventoryCount === 0;

  // Human-readable countdown label (static; parent should push updates via props)
  const countdownLabel = useMemo(() => {
    if (!startsAt) return null;
    const diff = Math.max(0, Math.floor((new Date(startsAt).getTime() - Date.now()) / 1000));
    if (diff === 0) return 'Starting now';
    const h = Math.floor(diff / 3600);
    const m = Math.floor((diff % 3600) / 60);
    const s = diff % 60;
    if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
    if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`;
    return `${s}s`;
  }, [startsAt]);

  return (
    <div className={styles.room}>
      <header className={styles.header}>
        <h2 className={styles.title} data-testid="artwork-title">{artworkTitle}</h2>
        <span
          className={`${styles.badge} ${isActive ? styles.badgeLive : ''}`}
          data-testid="drop-status"
        >
          {isActive ? 'Live' : status}
        </span>
      </header>

      {/* ── WAITING ROOM ── */}
      {isScheduled && (
        <div className={styles.waitingRoom}>
          {countdownLabel && (
            <div className={styles.countdown}>
              <span className={styles.countdownLabel}>Starts in</span>
              <span className={styles.countdownValue} data-testid="countdown">
                {countdownLabel}
              </span>
            </div>
          )}

          <div className={styles.queueInfo}>
            {queuePosition !== null ? (
              <p className={styles.queuePosition} data-testid="queue-position">
                You are <strong>#{queuePosition}</strong> in line
              </p>
            ) : null}
            <p className={styles.queueSize} data-testid="queue-size">
              {queueSize} {queueSize === 1 ? 'person' : 'people'} waiting
            </p>
          </div>

          {queuePosition === null && (
            <Button
              variant="primary"
              onClick={onJoinQueue}
              data-testid="join-queue"
            >
              Join Queue
            </Button>
          )}
        </div>
      )}

      {/* ── LIVE ROOM ── */}
      {isActive && (
        <div className={styles.liveRoom}>
          <div className={styles.inventoryRow}>
            <InventoryIndicator count={inventoryCount} />
          </div>

          {claimError && (
            <p className={styles.error} data-testid="claim-error">{claimError}</p>
          )}

          <Button
            variant="primary"
            onClick={isSoldOut ? undefined : onClaim}
            disabled={claimLoading || isSoldOut}
            data-testid="claim-button"
          >
            {claimLoading ? 'Claiming...' : isSoldOut ? 'Sold Out' : 'Claim'}
          </Button>
        </div>
      )}
    </div>
  );
}
