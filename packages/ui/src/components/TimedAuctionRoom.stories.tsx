import type { Meta, StoryObj } from '@storybook/react';
import { TimedAuctionRoom } from './TimedAuctionRoom';

const sampleBidHistory = [
  { id: 3, bidder_alias: 'collector_99', amount: 1200, placed_at: '2026-04-04T20:30:00Z' },
  { id: 2, bidder_alias: 'art_fan_42', amount: 900, placed_at: '2026-04-04T20:28:00Z' },
  { id: 1, bidder_alias: 'bidder_7', amount: 600, placed_at: '2026-04-04T20:25:00Z' },
];

const meta = {
  title: 'Components/TimedAuctionRoom',
  component: TimedAuctionRoom,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <div style={{ width: 640 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TimedAuctionRoom>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Active: Story = {
  args: {
    artworkTitle: 'Composition in Blue',
    currentPrice: 500,
    minIncrement: 100,
    timeRemaining: 300, // 5:00
    bidHistory: sampleBidHistory,
    status: 'active',
  },
};

export const Urgent: Story = {
  args: {
    artworkTitle: 'Last Light',
    currentPrice: 1200,
    minIncrement: 100,
    timeRemaining: 45,
    bidHistory: sampleBidHistory,
    status: 'active',
  },
};

export const AntiSnipeExtended: Story = {
  args: {
    artworkTitle: 'Edge of Night',
    currentPrice: 1200,
    minIncrement: 100,
    timeRemaining: 90,
    bidHistory: sampleBidHistory,
    status: 'active',
    antiSnipeExtended: true,
  },
};

export const Ended: Story = {
  args: {
    artworkTitle: 'The Persistence of Memory',
    currentPrice: 1200,
    minIncrement: 100,
    timeRemaining: 0,
    bidHistory: sampleBidHistory,
    status: 'sold',
  },
};
