import type { Meta, StoryObj } from '@storybook/react';
import { StripeOnboarding } from './StripeOnboarding';

const meta = {
  title: 'Components/StripeOnboarding',
  component: StripeOnboarding,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <div style={{ width: 400 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof StripeOnboarding>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Not connected — shows "Connect with Stripe" button. */
export const NotConnected: Story = {
  args: {
    status: 'not_connected',
  },
};

/** Pending verification — Stripe is reviewing the artist's information. */
export const Pending: Story = {
  args: {
    status: 'pending',
  },
};

/** Active — Stripe account is connected and payouts are enabled. */
export const Active: Story = {
  args: {
    status: 'active',
  },
};

/** Restricted — additional information required before payouts continue. */
export const Restricted: Story = {
  args: {
    status: 'restricted',
  },
};
