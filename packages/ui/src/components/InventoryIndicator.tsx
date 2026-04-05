import { useEffect, useRef, useState } from 'react';
import styles from './InventoryIndicator.module.css';

interface InventoryIndicatorProps {
  count: number;
  className?: string;
}

/**
 * Displays remaining inventory count with a pop animation on change.
 * When count reaches 0, renders "Sold Out" instead of a number.
 *
 * Uses CSS `scale(1.1)` transform driven by `--duration-fast` to draw
 * the buyer's attention whenever a unit is claimed.
 */
export function InventoryIndicator({ count, className }: InventoryIndicatorProps) {
  const prevRef = useRef(count);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    if (count !== prevRef.current) {
      setAnimating(true);
      prevRef.current = count;
    }
  }, [count]);

  const handleAnimationEnd = () => setAnimating(false);

  if (count === 0) {
    return (
      <span className={`${styles.soldOut} ${className ?? ''}`} data-testid="sold-out">
        Sold Out
      </span>
    );
  }

  return (
    <span
      className={`${styles.indicator} ${animating ? styles.pop : ''} ${className ?? ''}`}
      onAnimationEnd={handleAnimationEnd}
      data-testid="inventory-count"
    >
      {count} remaining
    </span>
  );
}
