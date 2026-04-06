import type { Meta, StoryObj } from '@storybook/react';
import { ArtistCard, ArtistCardSkeleton } from './ArtistCard';

const meta = {
  title: 'Components/ArtistCard',
  component: ArtistCard,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <div style={{ width: 280 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ArtistCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Default card with MillerScottie data — image, nationality, work count. */
export const Default: Story = {
  args: {
    artist: {
      id: 1,
      name: 'MillerScottie',
      slug: 'millerscottie',
      nationality: 'TH',
      artworks: [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }],
      profile_image_url: 'https://placehold.co/120x120/f0f0f0/333?text=MS',
    },
    onClick: () => console.log('Card clicked'),
  },
};

/** No image variant — shows a placeholder initial instead of a photo. */
export const NoImage: Story = {
  name: 'No Image (Placeholder Initial)',
  args: {
    artist: {
      id: 2,
      name: 'Kaia Nakamura',
      slug: 'kaia-nakamura',
      nationality: 'JP',
      artworks: [{ id: 10 }],
      profile_image_url: undefined,
    },
    onClick: () => console.log('Card clicked'),
  },
};

/** Artist with no nationality and no artworks — minimal data variant. */
export const Minimal: Story = {
  args: {
    artist: {
      id: 3,
      name: 'New Artist',
      slug: 'new-artist',
      artworks: [],
    },
    onClick: () => console.log('Card clicked'),
  },
};

/** Loading skeleton placeholder — used while artist data is fetching. */
export const Skeleton: Story = {
  render: () => (
    <div style={{ width: 280 }}>
      <ArtistCardSkeleton />
    </div>
  ),
};
