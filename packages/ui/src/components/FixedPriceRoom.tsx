import { Button } from '../primitives/Button';
import { InventoryIndicator } from './InventoryIndicator';
import styles from './FixedPriceRoom.module.css';

export interface FixedPriceRoomProps {
  artworkTitle: string;
  price: number;
  inventoryCount: number;
  status: string;
  onPurchase?: () => void;
  purchaseLoading?: boolean;
  purchaseError?: string | null;
}

/**
 * FixedPriceRoom — no bidding, no timer.
 *
 * Shows a large price, a "Buy Now" button, and the remaining inventory.
 * When inventory is 0 the button becomes disabled and its label reads "Sold Out".
 */
export function FixedPriceRoom({
  artworkTitle,
  price,
  inventoryCount,
  status,
  onPurchase,
  purchaseLoading,
  purchaseError,
}: FixedPriceRoomProps) {
  const isSoldOut = inventoryCount === 0 || status === 'sold';
  const isActive = status === 'active';

  return (
    <div className={styles.room}>
      <header className={styles.header}>
        <h2 className={styles.title} data-testid="artwork-title">{artworkTitle}</h2>
        <span className={styles.statusBadge} data-testid="status-badge">
          {isSoldOut ? 'Sold Out' : status}
        </span>
      </header>

      <div className={styles.priceDisplay}>
        <span className={styles.priceLabel}>Price</span>
        <span className={styles.priceValue} data-testid="fixed-price">
          ${price.toLocaleString()}
        </span>
      </div>

      <div className={styles.inventoryRow}>
        <InventoryIndicator count={inventoryCount} />
      </div>

      {purchaseError && (
        <p className={styles.error} data-testid="purchase-error">{purchaseError}</p>
      )}

      {isActive && (
        <Button
          variant="primary"
          onClick={isSoldOut ? undefined : onPurchase}
          disabled={purchaseLoading || isSoldOut}
          data-testid="buy-now"
        >
          {purchaseLoading ? 'Processing...' : isSoldOut ? 'Sold Out' : 'Buy Now'}
        </Button>
      )}
    </div>
  );
}
