import { useState, useCallback } from 'react';

interface UseBidOptions {
  currentPrice: number;
  minIncrement: number;
  send: (event: string, payload: Record<string, unknown>) => void;
}

interface UseBidReturn {
  bidAmount: string;
  setBidAmount: (value: string) => void;
  error: string | null;
  loading: boolean;
  validate: () => boolean;
  submit: () => void;
}

/**
 * Manages bid form state, validation, and submission.
 *
 * Validates that the bid amount exceeds currentPrice + minIncrement,
 * handles loading/error states, and submits bids via the provided
 * WebSocket send function.
 */
export function useBid({ currentPrice, minIncrement, send }: UseBidOptions): UseBidReturn {
  const [bidAmount, setBidAmount] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const minBid = currentPrice + minIncrement;

  const validate = useCallback((): boolean => {
    const amount = parseFloat(bidAmount);

    if (isNaN(amount)) {
      setError('Enter a valid number');
      return false;
    }

    if (amount < minBid) {
      setError(`Minimum bid is $${minBid.toLocaleString()}`);
      return false;
    }

    setError(null);
    return true;
  }, [bidAmount, minBid]);

  const submit = useCallback(() => {
    if (!validate()) return;

    const amount = parseFloat(bidAmount);
    setLoading(true);
    setError(null);

    try {
      send('bid:place', { amount });
      setBidAmount('');
    } catch {
      setError('Failed to place bid. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [bidAmount, validate, send]);

  return {
    bidAmount,
    setBidAmount,
    error,
    loading,
    validate,
    submit,
  };
}
