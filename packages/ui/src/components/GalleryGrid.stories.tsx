import type { Meta, StoryObj } from '@storybook/react';
import { GalleryGrid } from './GalleryGrid';
import type { ArtworkSummary } from './ArtworkCard';

const sampleArtworks: ArtworkSummary[] = [
  {
    id: 1,
    title: 'Composition VII',
    artist_name: 'Wassily Kandinsky',
    image_url: 'https://placehold.co/400x300/f0f0f0/333?text=1',
    current_price: 12500,
    status: 'active',
  },
  {
    id: 2,
    title: 'Starry Night',
    artist_name: 'Vincent van Gogh',
    image_url: 'https://placehold.co/400x300/f0f0f0/333?text=2',
    current_price: null,
    status: 'upcoming',
  },
  {
    id: 3,
    title: 'Water Lilies',
    artist_name: 'Claude Monet',
    image_url: 'https://placehold.co/400x300/f0f0f0/333?text=3',
    current_price: 45000,
    status: 'sold',
  },
  {
    id: 4,
    title: 'The Persistence of Memory',
    artist_name: 'Salvador Dali',
    image_url: 'https://placehold.co/400x300/f0f0f0/333?text=4',
    current_price: 8200,
    status: 'active',
  },
  {
    id: 5,
    title: 'Girl with a Pearl Earring',
    artist_name: 'Johannes Vermeer',
    image_url: 'https://placehold.co/400x300/f0f0f0/333?text=5',
    current_price: 33000,
    status: 'sold',
  },
  {
    id: 6,
    title: 'The Great Wave',
    artist_name: 'Katsushika Hokusai',
    image_url: 'https://placehold.co/400x300/f0f0f0/333?text=6',
    current_price: null,
    status: 'upcoming',
  },
];

const meta = {
  title: 'Components/GalleryGrid',
  component: GalleryGrid,
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <div style={{ padding: '1rem' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof GalleryGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { artworks: sampleArtworks },
};

export const Loading: Story = {
  args: { artworks: [], loading: true },
};

export const Empty: Story = {
  args: { artworks: [] },
};
