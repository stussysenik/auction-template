import type { Meta, StoryObj } from '@storybook/react';
import { CheckoutFlow } from './CheckoutFlow';

const meta = {
  title: 'Components/CheckoutFlow',
  component: CheckoutFlow,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <div style={{ width: 420 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CheckoutFlow>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Default input state with $8,500 price for Bangkok Transit. */
export const Default: Story = {
  args: {
    amount: 8500,
    artworkTitle: 'Bangkok Transit',
    auctionId: 1,
  },
};

/** Higher price variant -- $18,000 for Wai Khru Ceremony. */
export const HighPrice: Story = {
  args: {
    amount: 18000,
    artworkTitle: 'Wai Khru Ceremony',
    auctionId: 2,
  },
};

/**
 * Processing state.
 *
 * To see the processing spinner, click "Complete purchase" in the Default
 * story. The mock payment simulation runs for 2 seconds before transitioning
 * to success. This story documents the visual state.
 */
export const Processing: Story = {
  name: 'Processing (click Complete purchase)',
  args: {
    amount: 8500,
    artworkTitle: 'Bangkok Transit',
    auctionId: 1,
  },
  decorators: [
    (Story) => (
      <div>
        <p
          style={{
            marginBottom: '1rem',
            fontSize: '0.8125rem',
            color: 'var(--color-text-secondary, #888)',
            fontStyle: 'italic',
          }}
        >
          Click &quot;Complete purchase&quot; to see the processing and success states.
          The mock payment takes 2 seconds.
        </p>
        <Story />
      </div>
    ),
  ],
};
