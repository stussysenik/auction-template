import { useState, useCallback } from 'react';
import { useWebSocket } from './useWebSocket';
import { api } from '../lib/api';
import type { BidEntry } from '../components/AuctionRoom';

type AuctionStatus = 'upcoming' | 'active' | 'sold' | 'unsold' | 'scheduled';

/**
 * Auction mode determines which room component is rendered:
 *   - timed        → traditional countdown auction with bidding
 *   - live_drop    → inventory drop with queue system
 *   - open_bidding → artist-controlled close, no countdown
 *   - fixed_price  → no bidding, direct purchase
 */
export type AuctionMode = 'timed' | 'live_drop' | 'open_bidding' | 'fixed_price';

interface AuctionState {
  mode: AuctionMode;
  currentPrice: number;
  timeRemaining: number;
  bidHistory: BidEntry[];
  status: AuctionStatus;
  antiSnipeExtended: boolean;
  /** For live_drop and fixed_price modes — units remaining */
  inventoryCount: number;
  /** live_drop: caller's position in the queue (null if not joined) */
  queuePosition: number | null;
  /** live_drop: total number of people in the queue */
  queueSize: number;
  /** The artist who owns this auction — used to determine isArtist in the view */
  artistId: number | null;
  /** live_drop: ISO datetime when the drop goes live */
  startsAt: string | null;
}

/**
 * Maps a raw bid from the Phoenix channel into a BidEntry for rendering.
 *
 * The channel sends bids as `{user_id, amount_cents, timestamp}`.
 * The UI expects `{id, bidder_alias, amount (dollars), placed_at}`.
 * We derive a stable id from the timestamp and convert cents to dollars.
 */
function mapChannelBid(raw: Record<string, unknown>, index?: number): BidEntry {
  const amountCents = (raw.amount_cents as number) ?? 0;
  const userId = raw.user_id as string | number | undefined;
  const timestamp = raw.timestamp as string | undefined;

  return {
    id: raw.id as number ?? (timestamp ? new Date(timestamp).getTime() : Date.now() + (index ?? 0)),
    bidder_alias: userId != null ? `Bidder ${userId}` : 'Anonymous',
    amount: amountCents / 100,
    placed_at: timestamp ?? new Date().toISOString(),
  };
}

/**
 * Manages real-time auction state via WebSocket.
 *
 * Subscribes to a Phoenix channel for the given auction ID and processes
 * incoming events. The `mode` field in the join reply determines which room
 * component the view should render.
 *
 * Channel events handled:
 *   bid:new         — a new bid was placed (timed / open_bidding)
 *   extended        — anti-snipe timer extension (timed)
 *   status:changed  — generic status transition
 *   queue:joined    — caller's position confirmed after joining queue (live_drop)
 *   queue:updated   — queue size changed (live_drop)
 *   drop:live       — drop has gone live, transitions to "active" (live_drop)
 *   claim:success   — item claimed; payload contains remaining inventory (live_drop)
 *   purchase:success — item purchased (fixed_price)
 *
 * On join the channel replies with `{state, recent_bids, queue_position, queue_size}`.
 * `state` contains: mode, status, current_price_cents, inventory_count, starts_at, artist_id.
 */
export function useAuction(auctionId: number, initialState?: Partial<AuctionState>) {
  const [state, setState] = useState<AuctionState>({
    mode: initialState?.mode ?? 'timed',
    currentPrice: initialState?.currentPrice ?? 0,
    timeRemaining: initialState?.timeRemaining ?? 0,
    bidHistory: initialState?.bidHistory ?? [],
    status: initialState?.status ?? 'upcoming',
    antiSnipeExtended: false,
    inventoryCount: initialState?.inventoryCount ?? 0,
    queuePosition: initialState?.queuePosition ?? null,
    queueSize: initialState?.queueSize ?? 0,
    artistId: initialState?.artistId ?? null,
    startsAt: initialState?.startsAt ?? null,
  });

  /**
   * Called when the Phoenix channel responds to phx_join with:
   * `{state: %{...}, recent_bids: [...], queue_position: int|nil, queue_size: int}`.
   *
   * Hydrates all mode-specific fields from the join reply so the view can
   * immediately render the correct room without waiting for a live event.
   */
  const handleJoinReply = useCallback((response: Record<string, unknown>) => {
    const channelState = response.state as Record<string, unknown> | undefined;
    const recentBids = response.recent_bids as Record<string, unknown>[] | undefined;
    const queuePosition = response.queue_position as number | null | undefined;
    const queueSize = response.queue_size as number | undefined;

    setState((prev) => {
      const updates: Partial<AuctionState> = {};

      // Hydrate bid history from join reply (last 10 bids from the engine).
      if (Array.isArray(recentBids) && recentBids.length > 0) {
        updates.bidHistory = recentBids.map((b, i) => mapChannelBid(b, i));
      }

      if (channelState) {
        // Auction mode — determines which room component is rendered
        const mode = channelState.mode as AuctionMode | undefined;
        if (mode) updates.mode = mode;

        // Current price (timed / open_bidding)
        const priceCents = channelState.current_price_cents as number | undefined;
        if (priceCents != null) updates.currentPrice = priceCents / 100;

        // Status
        const status = channelState.status as AuctionStatus | undefined;
        if (status) updates.status = status;

        // Inventory (live_drop / fixed_price)
        const inventoryCount = channelState.inventory_count as number | undefined;
        if (inventoryCount != null) updates.inventoryCount = inventoryCount;

        // Drop start time (live_drop)
        const startsAt = channelState.starts_at as string | undefined;
        if (startsAt != null) updates.startsAt = startsAt;

        // Artist ID (open_bidding)
        const artistId = channelState.artist_id as number | undefined;
        if (artistId != null) updates.artistId = artistId;
      }

      // Queue state (live_drop) — top-level in join reply, not inside state
      if (queuePosition !== undefined) updates.queuePosition = queuePosition ?? null;
      if (queueSize !== undefined) updates.queueSize = queueSize;

      return { ...prev, ...updates };
    });
  }, []);

  const handleMessage = useCallback((event: string, payload: Record<string, unknown>) => {
    switch (event) {
      /**
       * bid:new — Phoenix broadcasts when a new bid is placed.
       * Payload: {user_id, amount_cents, current_price_cents, bid_count, ends_at}
       */
      case 'bid:new': {
        const currentPriceCents = (payload.current_price_cents as number) ?? (payload.amount_cents as number) ?? 0;
        const newBid = mapChannelBid(payload);

        setState((prev) => ({
          ...prev,
          currentPrice: currentPriceCents / 100,
          bidHistory: [newBid, ...prev.bidHistory],
          antiSnipeExtended: false,
        }));
        break;
      }

      /**
       * extended — anti-snipe timer extension triggered.
       * Payload includes updated ends_at or time_remaining.
       */
      case 'extended': {
        const newTime = payload.time_remaining as number | undefined;
        setState((prev) => ({
          ...prev,
          timeRemaining: newTime ?? prev.timeRemaining,
          antiSnipeExtended: true,
        }));
        break;
      }

      /**
       * status:changed — auction status transition (e.g. upcoming -> active -> sold).
       * Payload: {status, ends_at}
       */
      case 'status:changed': {
        const newStatus = payload.status as AuctionStatus;
        setState((prev) => ({
          ...prev,
          status: newStatus,
        }));
        break;
      }

      /**
       * queue:joined — server confirms the caller has joined the drop queue.
       * Payload: {queue_position, queue_size}
       */
      case 'queue:joined': {
        const queuePosition = payload.queue_position as number | null | undefined;
        const queueSize = payload.queue_size as number | undefined;
        setState((prev) => ({
          ...prev,
          queuePosition: queuePosition !== undefined ? (queuePosition ?? null) : prev.queuePosition,
          queueSize: queueSize ?? prev.queueSize,
        }));
        break;
      }

      /**
       * queue:updated — another user joined or left the queue; queue_size changed.
       * Payload: {queue_size}
       */
      case 'queue:updated': {
        const queueSize = payload.queue_size as number | undefined;
        if (queueSize != null) {
          setState((prev) => ({ ...prev, queueSize }));
        }
        break;
      }

      /**
       * drop:live — the scheduled drop has opened; transition to "active".
       * Payload may include inventory_count.
       */
      case 'drop:live': {
        const inventoryCount = payload.inventory_count as number | undefined;
        setState((prev) => ({
          ...prev,
          status: 'active',
          inventoryCount: inventoryCount ?? prev.inventoryCount,
        }));
        break;
      }

      /**
       * claim:success — caller successfully claimed a unit.
       * Payload: {remaining}
       */
      case 'claim:success': {
        const remaining = payload.remaining as number | undefined;
        setState((prev) => ({
          ...prev,
          inventoryCount: remaining ?? Math.max(0, prev.inventoryCount - 1),
        }));
        break;
      }

      /**
       * purchase:success — caller successfully purchased a fixed-price item.
       * Payload: {remaining}
       */
      case 'purchase:success': {
        const remaining = payload.remaining as number | undefined;
        setState((prev) => ({
          ...prev,
          inventoryCount: remaining ?? Math.max(0, prev.inventoryCount - 1),
          status: remaining === 0 ? 'sold' : prev.status,
        }));
        break;
      }

      case 'phx_reply':
        // Join acknowledgement — handled by onJoinReply callback
        break;

      default:
        break;
    }
  }, []);

  const { connected, send } = useWebSocket({
    url: api.wsUrl,
    topic: `auction:${auctionId}`,
    onMessage: handleMessage,
    onJoinReply: handleJoinReply,
  });

  return {
    ...state,
    connected,
    send,
  };
}
