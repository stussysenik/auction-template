import { useState, useCallback } from 'react';
import { useWebSocket } from './useWebSocket';
import { api } from '../lib/api';
import type { BidEntry } from '../components/AuctionRoom';

type AuctionStatus = 'upcoming' | 'active' | 'sold' | 'unsold';

interface AuctionState {
  currentPrice: number;
  timeRemaining: number;
  bidHistory: BidEntry[];
  status: AuctionStatus;
  antiSnipeExtended: boolean;
}

/**
 * Manages real-time auction state via WebSocket.
 *
 * Subscribes to a Phoenix channel for the given auction ID and processes
 * incoming events: bid:new, auction:extended, state:changed.
 * Returns the live auction state for rendering in AuctionRoom.
 */
export function useAuction(auctionId: number, initialState?: Partial<AuctionState>) {
  const [state, setState] = useState<AuctionState>({
    currentPrice: initialState?.currentPrice ?? 0,
    timeRemaining: initialState?.timeRemaining ?? 0,
    bidHistory: initialState?.bidHistory ?? [],
    status: initialState?.status ?? 'upcoming',
    antiSnipeExtended: false,
  });

  const handleMessage = useCallback((event: string, payload: Record<string, unknown>) => {
    switch (event) {
      case 'bid:new': {
        const bid = payload as unknown as BidEntry & { amount: number };
        setState((prev) => ({
          ...prev,
          currentPrice: bid.amount,
          bidHistory: [bid, ...prev.bidHistory],
          antiSnipeExtended: false,
        }));
        break;
      }
      case 'auction:extended': {
        const newTime = payload.time_remaining as number;
        setState((prev) => ({
          ...prev,
          timeRemaining: newTime,
          antiSnipeExtended: true,
        }));
        break;
      }
      case 'state:changed': {
        const newStatus = payload.status as AuctionStatus;
        setState((prev) => ({
          ...prev,
          status: newStatus,
        }));
        break;
      }
      case 'phx_reply':
        // Channel join acknowledgement -- no state update needed
        break;
      default:
        break;
    }
  }, []);

  const { connected, send } = useWebSocket({
    url: api.wsUrl,
    topic: `auction:${auctionId}`,
    onMessage: handleMessage,
  });

  return {
    ...state,
    connected,
    send,
  };
}
