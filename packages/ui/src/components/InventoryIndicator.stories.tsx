import type { Meta, StoryObj } from '@storybook/react';
import { InventoryIndicator } from './InventoryIndicator';

const meta = {
  title: 'Components/InventoryIndicator',
  component: InventoryIndicator,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof InventoryIndicator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Count10: Story = {
  args: {
    count: 10,
  },
};

export const LowStock: Story = {
  args: {
    count: 3,
  },
};

export const LastOne: Story = {
  args: {
    count: 1,
  },
};

export const SoldOut: Story = {
  args: {
    count: 0,
  },
};
