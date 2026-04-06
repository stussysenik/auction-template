import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { TimedAuctionRoom } from '../components/TimedAuctionRoom';
import { DropRoom } from '../components/DropRoom';
import { OpenBiddingRoom } from '../components/OpenBiddingRoom';
import { FixedPriceRoom } from '../components/FixedPriceRoom';
import { CheckoutFlow } from '../components/CheckoutFlow';
import { useAuction } from '../hooks/useAuction';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { useBid } from '../hooks/useBid';
import { useConfig } from '../lib/config';
import { Button } from '../primitives/Button';
import { api } from '../lib/api';
import { MOCK_ARTWORK_DETAILS, MOCK_AUCTIONS, delay } from '../lib/mock';
import { navigateWithTransition } from '../lib/navigation';
import type { MockArtworkFull, MockAuction } from '../lib/mock';
import type { BidEntry } from '../components/AuctionRoom';
import styles from './AuctionPage.module.css';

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
 * AuctionPage — two-panel layout for a single auction.
 *
 * Left panel: artwork image (sticky, full-height).
 * Right panel: artwork metadata + the correct room component based on auction mode.
 *
 * Fetches artwork detail and auction data from the API with a mock fallback
 * when the backend is unreachable (same pattern as ArtworkDetail).
 */
export function AuctionPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const auctionId = parseInt(id || '0', 10);

  // ── Artwork data ──────────────────────────────────────────────────────────
  const [artwork, setArtwork] = useState<MockArtworkFull | null>(null);
  const [mockAuction, setMockAuction] = useState<MockAuction | null>(null);
  const [loading, setLoading] = useState(true);
  const [imageLoaded, setImageLoaded] = useState(false);

  // Checkout overlay state
  const [showCheckout, setShowCheckout] = useState(false);

  // Loading states for actions that aren't managed by useBid
  const [claimLoading, setClaimLoading] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);
  const [closeLoading, setCloseLoading] = useState(false);
  const [purchaseLoading, setPurchaseLoading] = useState(false);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);

  // ── Initial auction data from REST (hydrates useAuction) ──────────────────
  const [initialData, setInitialData] = useState<AuctionData | null>(null);

  useEffect(() => {
    if (!auctionId) return;
    let cancelled = false;

    // Fetch artwork detail and auction data in parallel
    Promise.all([
      api.artworks.get(auctionId) as Promise<MockArtworkFull>,
      api.auctions.get(auctionId) as Promise<AuctionData>,
    ])
      .then(([artworkData, auctionData]) => {
        if (cancelled) return;
        setArtwork(artworkData);
        setInitialData(auctionData);
      })
      .catch(async () => {
        // Backend unavailable — fall back to mock data
        await delay();
        if (cancelled) return;

        // Try artwork details by ID
        const mockDetail = MOCK_ARTWORK_DETAILS[auctionId];
        if (mockDetail) {
          setArtwork(mockDetail);
          // Build initial data from artwork's auction field
          if (mockDetail.auction) {
            setInitialData({
              id: mockDetail.auction.id,
              artwork_title: mockDetail.title,
              current_price: mockDetail.auction.current_price,
              min_increment: mockDetail.auction.min_increment,
              time_remaining: mockDetail.auction.time_remaining,
              status: mockDetail.auction.status,
              bid_history: mockDetail.auction.bid_history,
            });
          }
        } else {
          // Try finding by auction ID in MOCK_AUCTIONS
          const found = Object.values(MOCK_AUCTIONS).find(a => a.id === auctionId);
          if (found) {
            setMockAuction(found);
            const artworkDetail = MOCK_ARTWORK_DETAILS[found.artwork_id];
            if (artworkDetail) {
              setArtwork(artworkDetail);
            } else {
              // Build a minimal artwork from the auction mock
              setArtwork({
                id: found.artwork_id,
                title: found.title,
                description: found.description,
                medium: '',
                dimensions: '',
                year: 2026,
                image_url: found.image_url,
                artist: found.artist,
                auction: {
                  id: found.id,
                  current_price: found.current_price_cents / 100,
                  min_increment: found.min_increment_cents / 100,
                  time_remaining: found.time_remaining,
                  status: found.status === 'ended' ? 'unsold' : found.status as 'upcoming' | 'active' | 'sold' | 'unsold',
                  bid_history: found.bid_history,
                },
              });
            }
            setInitialData({
              id: found.id,
              artwork_title: found.title,
              current_price: found.current_price_cents / 100,
              min_increment: found.min_increment_cents / 100,
              time_remaining: found.time_remaining,
              status: found.status === 'ended' ? 'unsold' : found.status as 'upcoming' | 'active' | 'sold' | 'unsold',
              bid_history: found.bid_history,
            });
          }
        }
      })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [auctionId]);

  // ── Real-time auction state via WebSocket ─────────────────────────────────

  const auction = useAuction(auctionId, initialData ? {
    currentPrice: initialData.current_price,
    timeRemaining: initialData.time_remaining,
    bidHistory: initialData.bid_history,
    status: initialData.status,
    // Seed mode from mock auction if available
    ...(mockAuction ? { mode: mockAuction.auction_mode } : {}),
    ...(mockAuction?.inventory_count != null ? { inventoryCount: mockAuction.inventory_count } : {}),
    ...(mockAuction?.starts_at ? { startsAt: mockAuction.starts_at } : {}),
    ...(mockAuction?.artist ? { artistId: mockAuction.artist.id } : {}),
  } : undefined);

  const { user } = useCurrentUser();
  const { config } = useConfig();

  const isArtist = !!(user?.artist && auction.artistId != null && user.artist.id === auction.artistId);

  const bid = useBid({
    currentPrice: auction.currentPrice,
    minIncrement: initialData?.min_increment ?? 1,
    send: auction.send,
  });

  // ── Action handlers that push events through the WebSocket ────────────────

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
    if (config.features.payments_enabled) {
      // Show CheckoutFlow overlay instead of sending a WebSocket event
      setShowCheckout(true);
      return;
    }
    // Legacy path: direct WS purchase when payments are disabled
    setPurchaseLoading(true);
    setPurchaseError(null);
    try {
      await auction.send('purchase', {});
    } catch (err) {
      setPurchaseError(err instanceof Error ? err.message : 'Purchase failed');
    } finally {
      setPurchaseLoading(false);
    }
  }, [auction, config.features.payments_enabled]);

  const handleCheckoutSuccess = useCallback(() => {
    setShowCheckout(false);
    // Notify the auction room that purchase is complete
    auction.send('purchase:confirmed', {});
  }, [auction]);

  const handleCheckoutDismiss = useCallback(() => {
    setShowCheckout(false);
  }, []);

  // ── Status label ──────────────────────────────────────────────────────────

  function statusLabel(status: string): string {
    switch (status) {
      case 'active': return 'Active';
      case 'upcoming': return 'Upcoming';
      case 'scheduled': return 'Upcoming';
      case 'sold': return 'Sold';
      case 'unsold': return 'Ended';
      default: return status;
    }
  }

  // ── Room component based on auction mode ──────────────────────────────────

  const artworkTitle = artwork?.title ?? `Auction #${auctionId}`;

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
            minIncrement={initialData?.min_increment ?? 1}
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
            minIncrement={initialData?.min_increment ?? 1}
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

  // ── Loading skeleton ──────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.grid}>
          <div className={styles.imagePanel}>
            <div className={`${styles.skeletonImage} skeleton`} />
          </div>
          <div className={styles.controlsPanel}>
            <div className={`${styles.skeletonTitle} skeleton`} />
            <div className={`${styles.skeletonMeta} skeleton`} />
            <div className={`${styles.skeletonRoom} skeleton`} />
          </div>
        </div>
      </div>
    );
  }

  // ── Error / not found ─────────────────────────────────────────────────────

  if (!artwork) {
    return (
      <div className={styles.page}>
        <div className={styles.errorContainer}>
          <p>Auction not found.</p>
          <Button variant="secondary" onClick={() => navigateWithTransition(navigate, '/')}>
            Back to Gallery
          </Button>
        </div>
      </div>
    );
  }

  // ── Two-panel layout ──────────────────────────────────────────────────────

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb}>
        <Button variant="ghost" onClick={() => navigateWithTransition(navigate, '/')}>
          Gallery
        </Button>
        <span className={styles.separator}>/</span>
        <span>{artwork.title}</span>
      </nav>

      <div className={styles.grid}>
        {/* Left panel: artwork image */}
        <div className={styles.imagePanel}>
          {!imageLoaded && (
            <div className={`${styles.imagePlaceholder} skeleton`} />
          )}
          <img
            src={artwork.image_url}
            alt={artwork.title}
            className={`${styles.image} ${imageLoaded ? styles.imageVisible : ''}`}
            onLoad={() => setImageLoaded(true)}
            data-testid="auction-image"
          />
        </div>

        {/* Right panel: info + auction controls */}
        <div className={styles.controlsPanel}>
          <div>
            <h1 className={styles.title} data-testid="auction-title">{artwork.title}</h1>
            <Link
              to={`/artists/${artwork.artist.slug}`}
              className={styles.artistLink}
              data-testid="artist-link"
            >
              {artwork.artist.name}
            </Link>
          </div>

          <span
            className={styles.statusBadge}
            data-status={auction.status}
            data-testid="auction-status"
          >
            {statusLabel(auction.status)}
          </span>

          {artwork.description && (
            <p className={styles.description}>{artwork.description}</p>
          )}

          {(artwork.medium || artwork.dimensions || artwork.year) && (
            <dl className={styles.metadata}>
              {artwork.year ? (
                <>
                  <dt>Year</dt>
                  <dd>{artwork.year}</dd>
                </>
              ) : null}
              {artwork.medium ? (
                <>
                  <dt>Medium</dt>
                  <dd>{artwork.medium}</dd>
                </>
              ) : null}
              {artwork.dimensions ? (
                <>
                  <dt>Dimensions</dt>
                  <dd>{artwork.dimensions}</dd>
                </>
              ) : null}
            </dl>
          )}

          <hr className={styles.divider} />

          <div className={styles.roomSection}>
            {renderRoom()}
          </div>
        </div>
      </div>

      {/* Checkout overlay — shown when buyer clicks Buy Now or Complete Purchase */}
      {showCheckout && config.features.payments_enabled && (
        <div className={styles.checkoutOverlay}>
          <div className={styles.checkoutPanel}>
            <button
              className={styles.checkoutClose}
              onClick={handleCheckoutDismiss}
              type="button"
              aria-label="Close checkout"
            >
              &times;
            </button>
            <CheckoutFlow
              amount={auction.currentPrice}
              artworkTitle={artworkTitle}
              auctionId={auctionId}
              onSuccess={handleCheckoutSuccess}
            />
          </div>
        </div>
      )}

      {/* "Complete Purchase" prompt for timed/open auction winners */}
      {auction.status === 'sold' &&
        config.features.payments_enabled &&
        !showCheckout &&
        user != null && (
          <div className={styles.completePurchaseBanner}>
            <p className={styles.completePurchaseText}>
              You won this auction! Complete your purchase to claim the artwork.
            </p>
            <Button variant="primary" onClick={() => setShowCheckout(true)}>
              Complete Purchase
            </Button>
          </div>
        )}

      {!auction.connected && (
        <div className={styles.connectionStatus}>
          Reconnecting...
        </div>
      )}
    </div>
  );
}
