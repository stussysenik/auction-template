import type { Meta, StoryObj } from '@storybook/react';
import { OpenBiddingRoom } from './OpenBiddingRoom';

const sampleBidHistory = [
  { id: 3, bidder_alias: 'collector_99', amount: 2400, placed_at: '2026-04-04T20:30:00Z' },
  { id: 2, bidder_alias: 'art_fan_42', amount: 1800, placed_at: '2026-04-04T20:28:00Z' },
  { id: 1, bidder_alias: 'bidder_7', amount: 1200, placed_at: '2026-04-04T20:25:00Z' },
];

const meta = {
  title: 'Components/OpenBiddingRoom',
  component: OpenBiddingRoom,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <div style={{ width: 640 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof OpenBiddingRoom>;

export default meta;
type Story = StoryObj<typeof meta>;

export const BuyerView: Story = {
  args: {
    artworkTitle: 'Open Field Study',
    currentPrice: 2400,
    minIncrement: 200,
    bidHistory: sampleBidHistory,
    status: 'active',
    isArtist: false,
  },
};

export const ArtistView: Story = {
  args: {
    artworkTitle: 'Open Field Study',
    currentPrice: 2400,
    minIncrement: 200,
    bidHistory: sampleBidHistory,
    status: 'active',
    isArtist: true,
  },
};

export const Closed: Story = {
  args: {
    artworkTitle: 'Open Field Study',
    currentPrice: 2400,
    minIncrement: 200,
    bidHistory: sampleBidHistory,
    status: 'closing',
    isArtist: false,
  },
};
