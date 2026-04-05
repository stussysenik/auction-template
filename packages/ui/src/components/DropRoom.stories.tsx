import type { Meta, StoryObj } from '@storybook/react';
import { DropRoom } from './DropRoom';

// A future datetime ~2 hours from a fixed reference point for story stability
const futureStartsAt = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();

const meta = {
  title: 'Components/DropRoom',
  component: DropRoom,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <div style={{ width: 480 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DropRoom>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ScheduledWaiting: Story = {
  args: {
    artworkTitle: 'Limited Run No. 7',
    status: 'scheduled',
    startsAt: futureStartsAt,
    inventoryCount: 10,
    queuePosition: 12,
    queueSize: 45,
  },
};

export const ScheduledNotJoined: Story = {
  args: {
    artworkTitle: 'Limited Run No. 7',
    status: 'scheduled',
    startsAt: futureStartsAt,
    inventoryCount: 10,
    queuePosition: null,
    queueSize: 44,
  },
};

export const ActiveClaimAvailable: Story = {
  args: {
    artworkTitle: 'Limited Run No. 7',
    status: 'active',
    startsAt: null,
    inventoryCount: 8,
    queuePosition: 3,
    queueSize: 44,
  },
};

export const SoldOut: Story = {
  args: {
    artworkTitle: 'Limited Run No. 7',
    status: 'active',
    startsAt: null,
    inventoryCount: 0,
    queuePosition: 5,
    queueSize: 44,
  },
};
