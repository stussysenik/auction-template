import { useState, useEffect, useRef } from 'react';
import { Button } from '../primitives/Button';
import { Input } from '../primitives/Input';
import type { BidEntry } from './AuctionRoom';
import styles from './OpenBiddingRoom.module.css';

export interface OpenBiddingRoomProps {
  artworkTitle: string;
  currentPrice: number;
  minIncrement: number;
  bidHistory: BidEntry[];
  status: string;
  /** When true, a "Close Auction" button appears below the bid form. */
  isArtist: boolean;
  onPlaceBid?: (amount: number) => void;
  onClose?: () => void;
  bidLoading?: boolean;
  bidError?: string | null;
  closeLoading?: boolean;
}

/**
 * OpenBiddingRoom — artist-controlled auction room with no countdown timer.
 *
 * The artist decides when to end the auction by pressing "Close Auction".
 * Until closed, bidders can place bids at any time. The bid form is disabled
 * once the auction status transitions away from "active".
 */
export function OpenBiddingRoom({
  artworkTitle,
  currentPrice,
  minIncrement,
  bidHistory,
  status,
  isArtist,
  onPlaceBid,
  onClose,
  bidLoading,
  bidError,
  closeLoading,
}: OpenBiddingRoomProps) {
  const [bidAmount, setBidAmount] = useState('');
  const prevPriceRef = useRef(currentPrice);
  const [priceAnimating, setPriceAnimating] = useState(false);

  // Animate price change
  useEffect(() => {
    if (currentPrice !== prevPriceRef.current) {
      setPriceAnimating(true);
      const timeout = setTimeout(() => setPriceAnimating(false), 300);
      prevPriceRef.current = currentPrice;
      return () => clearTimeout(timeout);
    }
  }, [currentPrice]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(bidAmount);
    if (!isNaN(amount) && onPlaceBid) {
      onPlaceBid(amount);
      setBidAmount('');
    }
  };

  const minBid = currentPrice + minIncrement;
  const isActive = status === 'active';

  return (
    <div className={styles.room}>
      <header className={styles.header}>
        <h2 className={styles.title} data-testid="artwork-title">{artworkTitle}</h2>
        <span className={styles.statusBadge} data-testid="status-badge">
          {isActive ? 'Open — Artist will close' : status}
        </span>
      </header>

      <div className={`${styles.priceDisplay} ${priceAnimating ? 'bid-pop' : ''}`}>
        <span className={styles.priceLabel}>Current Bid</span>
        <span className={styles.priceValue} data-testid="current-price">
          ${currentPrice.toLocaleString()}
        </span>
      </div>

      {isActive && (
        <form className={styles.bidForm} onSubmit={handleSubmit}>
          <Input
            type="number"
            label="Your Bid"
            placeholder={`Min $${minBid.toLocaleString()}`}
            value={bidAmount}
            onChange={(e) => setBidAmount(e.target.value)}
            min={minBid}
            step={minIncrement}
            error={bidError || undefined}
            data-testid="bid-input"
          />
          <Button
            type="submit"
            variant="primary"
            disabled={bidLoading || !bidAmount || parseFloat(bidAmount) < minBid}
            data-testid="place-bid"
          >
            {bidLoading ? 'Placing...' : 'Place Bid'}
          </Button>
        </form>
      )}

      {isArtist && isActive && (
        <div className={styles.artistControls}>
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={closeLoading}
            data-testid="close-auction"
          >
            {closeLoading ? 'Closing...' : 'Close Auction'}
          </Button>
        </div>
      )}

      <section className={styles.history}>
        <h3 className={styles.historyTitle}>Bid History</h3>
        {bidHistory.length === 0 ? (
          <p className={styles.emptyHistory}>No bids yet</p>
        ) : (
          <ul className={styles.historyList} data-testid="bid-history">
            {bidHistory.map((bid) => (
              <li key={bid.id} className={`${styles.historyItem} slide-in`}>
                <span className={styles.bidder}>{bid.bidder_alias}</span>
                <span className={styles.bidAmount}>${bid.amount.toLocaleString()}</span>
                <time className={styles.bidTime}>
                  {new Date(bid.placed_at).toLocaleTimeString()}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
