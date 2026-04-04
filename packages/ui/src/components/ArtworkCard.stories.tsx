import type { Meta, StoryObj } from '@storybook/react';
import { ArtworkCard } from './ArtworkCard';

const meta = {
  title: 'Components/ArtworkCard',
  component: ArtworkCard,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <div style={{ width: 360 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ArtworkCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    artwork: {
      id: 1,
      title: 'Composition VII',
      artist_name: 'Wassily Kandinsky',
      image_url: 'https://placehold.co/400x300/f0f0f0/333?text=Artwork',
      current_price: 12500,
      status: 'active',
    },
  },
};

export const Upcoming: Story = {
  args: {
    artwork: {
      id: 2,
      title: 'Starry Night',
      artist_name: 'Vincent van Gogh',
      image_url: 'https://placehold.co/400x300/f0f0f0/333?text=Upcoming',
      current_price: null,
      status: 'upcoming',
    },
  },
};

export const Sold: Story = {
  args: {
    artwork: {
      id: 3,
      title: 'Water Lilies',
      artist_name: 'Claude Monet',
      image_url: 'https://placehold.co/400x300/f0f0f0/333?text=Sold',
      current_price: 45000,
      status: 'sold',
    },
  },
};

export const Skeleton: Story = {
  args: { skeleton: true },
};
