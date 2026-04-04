import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuctionRoom } from '../components/AuctionRoom';
import { useAuction } from '../hooks/useAuction';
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
 * Auction room view -- wraps the AuctionRoom component with
 * real-time WebSocket state management via useAuction and useBid hooks.
 */
export function AuctionRoomView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [initialData, setInitialData] = useState<AuctionData | null>(null);
  const [loading, setLoading] = useState(true);

  const auctionId = parseInt(id || '0', 10);

  useEffect(() => {
    if (!auctionId) return;
    setLoading(true);
    (api.auctions.get(auctionId) as Promise<AuctionData>)
      .then(setInitialData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [auctionId]);

  const auction = useAuction(auctionId, initialData ? {
    currentPrice: initialData.current_price,
    timeRemaining: initialData.time_remaining,
    bidHistory: initialData.bid_history,
    status: initialData.status,
  } : undefined);

  const bid = useBid({
    currentPrice: auction.currentPrice,
    minIncrement: initialData?.min_increment ?? 1,
    send: auction.send,
  });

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

  return (
    <div className={styles.container}>
      <nav className={styles.breadcrumb}>
        <Button variant="ghost" onClick={() => navigateWithTransition(navigate, '/')}>
          Gallery
        </Button>
        <span className={styles.separator}>/</span>
        <span>Auction #{auctionId}</span>
      </nav>

      <AuctionRoom
        artworkTitle={initialData.artwork_title}
        currentPrice={auction.currentPrice}
        minIncrement={initialData.min_increment}
        timeRemaining={auction.timeRemaining}
        bidHistory={auction.bidHistory}
        antiSnipeExtended={auction.antiSnipeExtended}
        status={auction.status}
        onPlaceBid={bid.submit}
        bidLoading={bid.loading}
        bidError={bid.error}
      />

      {!auction.connected && (
        <div className={styles.connectionStatus}>
          Reconnecting...
        </div>
      )}
    </div>
  );
}
