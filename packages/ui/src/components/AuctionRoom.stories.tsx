import type { Meta, StoryObj } from '@storybook/react';
import { AuctionRoom } from './AuctionRoom';

const sampleBidHistory = [
  { id: 3, bidder_alias: 'collector_99', amount: 15000, placed_at: '2026-04-04T20:30:00Z' },
  { id: 2, bidder_alias: 'art_fan_42', amount: 14500, placed_at: '2026-04-04T20:28:00Z' },
  { id: 1, bidder_alias: 'bidder_7', amount: 14000, placed_at: '2026-04-04T20:25:00Z' },
];

const meta = {
  title: 'Components/AuctionRoom',
  component: AuctionRoom,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <div style={{ width: 640 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AuctionRoom>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Active: Story = {
  args: {
    artworkTitle: 'Composition VII',
    currentPrice: 15000,
    minIncrement: 500,
    timeRemaining: 3600,
    bidHistory: sampleBidHistory,
    status: 'active',
  },
};

export const LastMinute: Story = {
  args: {
    artworkTitle: 'Starry Night',
    currentPrice: 42000,
    minIncrement: 1000,
    timeRemaining: 45,
    bidHistory: sampleBidHistory,
    status: 'active',
    antiSnipeExtended: true,
  },
};

export const Upcoming: Story = {
  args: {
    artworkTitle: 'Water Lilies',
    currentPrice: 10000,
    minIncrement: 500,
    timeRemaining: 0,
    bidHistory: [],
    status: 'upcoming',
  },
};

export const Sold: Story = {
  args: {
    artworkTitle: 'The Persistence of Memory',
    currentPrice: 55000,
    minIncrement: 1000,
    timeRemaining: 0,
    bidHistory: sampleBidHistory,
    status: 'sold',
  },
};
