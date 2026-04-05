import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { TimedAuctionRoom } from '../components/TimedAuctionRoom';
import { DropRoom } from '../components/DropRoom';
import { OpenBiddingRoom } from '../components/OpenBiddingRoom';
import { FixedPriceRoom } from '../components/FixedPriceRoom';
import { useAuction } from '../hooks/useAuction';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { useBid } from '../hooks/useBid';
import { Button } from '../primitives/Button';
import { api } from '../lib/api';
import { navigateWithTransition } from '../lib/navigation';
import type { BidEntry } from '../components/AuctionRoom';
import styles from './AuctionRoomView.module.css';

interface AuctionData {
  id: number;
  artwork_title: string;
  current_price: number;
  min_increment: number;
  time_remaining: number;
  status: 'upcoming' | 'active' | 'sold' | 'unsold';
  bid_history: BidEntry[];
}

/**
 * Auction room view — fetches initial auction data then connects to the
 * Phoenix channel via `useAuction`. Once the channel join reply arrives,
 * `auction.mode` determines which room component is rendered:
 *
 *   timed        → TimedAuctionRoom  (countdown, bid history)
 *   live_drop    → DropRoom          (queue + claim flow)
 *   open_bidding → OpenBiddingRoom   (artist-controlled close)
 *   fixed_price  → FixedPriceRoom    (buy-now, no bidding)
 */
export function AuctionRoomView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [initialData, setInitialData] = useState<AuctionData | null>(null);
  const [loading, setLoading] = useState(true);

  // Loading states for actions that aren't managed by useBid
  const [claimLoading, setClaimLoading] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);
  const [closeLoading, setCloseLoading] = useState(false);
  const [purchaseLoading, setPurchaseLoading] = useState(false);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);

  const auctionId = parseInt(id || '0', 10);

  useEffect(() => {
    if (!auctionId) return;
    let cancelled = false;
    (api.auctions.get(auctionId) as Promise<AuctionData>)
      .then((data) => { if (!cancelled) setInitialData(data); })
      .catch(console.error)
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [auctionId]);

  const auction = useAuction(auctionId, initialData ? {
    currentPrice: initialData.current_price,
    timeRemaining: initialData.time_remaining,
    bidHistory: initialData.bid_history,
    status: initialData.status,
  } : undefined);

  const { user } = useCurrentUser();

  // isArtist: true when the logged-in user's artist id matches the auction's artistId
  const isArtist = !!(user?.artist && auction.artistId != null && user.artist.id === auction.artistId);

  const bid = useBid({
    currentPrice: auction.currentPrice,
    minIncrement: initialData?.min_increment ?? 1,
    send: auction.send,
  });

  // ── Action handlers that push events through the WebSocket ──────────────

  const handleJoinQueue = useCallback(() => {
    auction.send('queue:join', {});
  }, [auction]);

  const handleClaim = useCallback(async () => {
    setClaimLoading(true);
    setClaimError(null);
    try {
      await auction.send('claim', {});
    } catch (err) {
      setClaimError(err instanceof Error ? err.message : 'Claim failed');
    } finally {
      setClaimLoading(false);
    }
  }, [auction]);

  const handleClose = useCallback(async () => {
    setCloseLoading(true);
    try {
      await auction.send('close', {});
    } finally {
      setCloseLoading(false);
    }
  }, [auction]);

  const handlePurchase = useCallback(async () => {
    setPurchaseLoading(true);
    setPurchaseError(null);
    try {
      await auction.send('purchase', {});
    } catch (err) {
      setPurchaseError(err instanceof Error ? err.message : 'Purchase failed');
    } finally {
      setPurchaseLoading(false);
    }
  }, [auction]);

  // ── Render ───────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={`${styles.skeleton} skeleton`} style={{ height: '400px' }} />
      </div>
    );
  }

  if (!initialData) {
    return (
      <div className={styles.container}>
        <p>Auction not found.</p>
        <Button variant="secondary" onClick={() => navigateWithTransition(navigate, '/')}>
          Back to Gallery
        </Button>
      </div>
    );
  }

  const artworkTitle = initialData.artwork_title;

  function renderRoom() {
    switch (auction.mode) {
      case 'live_drop':
        return (
          <DropRoom
            artworkTitle={artworkTitle}
            status={auction.status}
            startsAt={auction.startsAt}
            inventoryCount={auction.inventoryCount}
            queuePosition={auction.queuePosition}
            queueSize={auction.queueSize}
            onJoinQueue={handleJoinQueue}
            onClaim={handleClaim}
            claimLoading={claimLoading}
            claimError={claimError}
          />
        );

      case 'open_bidding':
        return (
          <OpenBiddingRoom
            artworkTitle={artworkTitle}
            currentPrice={auction.currentPrice}
            minIncrement={initialData!.min_increment}
            bidHistory={auction.bidHistory}
            status={auction.status}
            isArtist={isArtist}
            onPlaceBid={bid.submit}
            onClose={handleClose}
            bidLoading={bid.loading}
            bidError={bid.error}
            closeLoading={closeLoading}
          />
        );

      case 'fixed_price':
        return (
          <FixedPriceRoom
            artworkTitle={artworkTitle}
            price={auction.currentPrice}
            inventoryCount={auction.inventoryCount}
            status={auction.status}
            onPurchase={handlePurchase}
            purchaseLoading={purchaseLoading}
            purchaseError={purchaseError}
          />
        );

      case 'timed':
      default:
        return (
          <TimedAuctionRoom
            artworkTitle={artworkTitle}
            currentPrice={auction.currentPrice}
            minIncrement={initialData!.min_increment}
            timeRemaining={auction.timeRemaining}
            bidHistory={auction.bidHistory}
            antiSnipeExtended={auction.antiSnipeExtended}
            status={auction.status}
            onPlaceBid={bid.submit}
            bidLoading={bid.loading}
            bidError={bid.error}
          />
        );
    }
  }

  return (
    <div className={styles.container}>
      <nav className={styles.breadcrumb}>
        <Button variant="ghost" onClick={() => navigateWithTransition(navigate, '/')}>
          Gallery
        </Button>
        <span className={styles.separator}>/</span>
        <span>Auction #{auctionId}</span>
      </nav>

      {renderRoom()}

      {!auction.connected && (
        <div className={styles.connectionStatus}>
          Reconnecting...
        </div>
      )}
    </div>
  );
}
