import type { Meta, StoryObj } from '@storybook/react';
import { FixedPriceRoom } from './FixedPriceRoom';

const meta = {
  title: 'Components/FixedPriceRoom',
  component: FixedPriceRoom,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <div style={{ width: 480 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FixedPriceRoom>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Available: Story = {
  args: {
    artworkTitle: 'Edition Print No. 3',
    price: 250,
    inventoryCount: 5,
    status: 'active',
  },
};

export const SoldOut: Story = {
  args: {
    artworkTitle: 'Edition Print No. 3',
    price: 250,
    inventoryCount: 0,
    status: 'active',
  },
};

export const Loading: Story = {
  args: {
    artworkTitle: 'Edition Print No. 3',
    price: 250,
    inventoryCount: 5,
    status: 'active',
    purchaseLoading: true,
  },
};
