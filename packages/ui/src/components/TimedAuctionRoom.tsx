import { useState, useEffect, useRef } from 'react';
import { Button } from '../primitives/Button';
import { Input } from '../primitives/Input';
import styles from './AuctionRoom.module.css';
import type { BidEntry } from './AuctionRoom';

interface TimedAuctionRoomProps {
  artworkTitle: string;
  currentPrice: number;
  minIncrement: number;
  timeRemaining: number; // seconds
  bidHistory: BidEntry[];
  antiSnipeExtended?: boolean;
  status: 'upcoming' | 'active' | 'sold' | 'unsold' | 'scheduled';
  onPlaceBid?: (amount: number) => void;
  bidLoading?: boolean;
  bidError?: string | null;
}

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function TimedAuctionRoom({
  artworkTitle,
  currentPrice,
  minIncrement,
  timeRemaining,
  bidHistory,
  antiSnipeExtended,
  status,
  onPlaceBid,
  bidLoading,
  bidError,
}: TimedAuctionRoomProps) {
  const [bidAmount, setBidAmount] = useState('');
  const [displayTime, setDisplayTime] = useState(timeRemaining);
  const prevPriceRef = useRef(currentPrice);
  const [priceAnimating, setPriceAnimating] = useState(false);

  // Sync countdown with incoming timeRemaining
  useEffect(() => {
    setDisplayTime(timeRemaining);
  }, [timeRemaining]);

  // Tick the countdown locally
  useEffect(() => {
    if (status !== 'active' || displayTime <= 0) return;
    const interval = setInterval(() => {
      setDisplayTime((t) => Math.max(0, t - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [status, displayTime]);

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
        <div className={styles.status}>
          {isActive ? (
            <span
              className={`${styles.timer} ${displayTime <= 60 ? styles.timerUrgent : ''}`}
              data-testid="auction-timer"
            >
              {formatTime(displayTime)}
            </span>
          ) : (
            <span className={styles.statusBadge} data-testid="status-badge">{status}</span>
          )}
        </div>
      </header>

      <div className={`${styles.priceDisplay} ${priceAnimating ? 'bid-pop' : ''}`}>
        <span className={styles.priceLabel}>Current Bid</span>
        <span className={styles.priceValue} data-testid="current-price">
          ${currentPrice.toLocaleString()}
        </span>
      </div>

      {antiSnipeExtended && (
        <div className={styles.antiSnipe} data-testid="anti-snipe-banner">
          Time extended — anti-snipe protection active
        </div>
      )}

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
