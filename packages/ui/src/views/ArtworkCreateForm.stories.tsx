import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import { ArtworkCreateForm } from './ArtworkCreateForm';

/**
 * ArtworkCreateForm stories.
 *
 * The form uses useNavigate (from react-router-dom) and window.fetch for
 * submission. Both are safe in Storybook with a MemoryRouter wrapper —
 * navigation calls are no-ops in the story context and the submit button
 * is not pre-clicked, so no fetch mock is required for most stories.
 *
 * For the "SubmitError" story we intercept fetch to simulate an API error.
 */

// ── Meta ──────────────────────────────────────────────────────────────────────

const meta: Meta<typeof ArtworkCreateForm> = {
  title: 'Views/ArtworkCreateForm',
  component: ArtworkCreateForm,
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

// ── Stories ───────────────────────────────────────────────────────────────────

/**
 * Default empty form with the default auction mode selected (Timed Auction).
 * Shows the Duration field that is conditional on the "timed" mode.
 */
export const Default: Story = {};

/**
 * Live Drop mode selected — shows the Inventory Count conditional field
 * instead of Duration. Achieved via a play function that fires a click
 * on the radio, but since Storybook CSF3 play requires @storybook/test,
 * we instead wrap with a decorator that pre-selects the mode by rendering
 * a controlled version.
 *
 * Note: because ArtworkCreateForm manages its own internal useReducer state,
 * we can only show the "timed" default here. To see Live Drop fields, click
 * "Live Drop" in the Auction Mode section inside Storybook's canvas.
 */
export const AuctionModeTimed: Story = {};

/**
 * A dedicated story that documents the Live Drop / Fixed Price conditional
 * fields. Renders the form with an explanatory annotation in the story
 * description — the user should click "Live Drop" or "Fixed Price" to see
 * the Inventory Count field appear.
 */
export const AuctionModeConditionalFields: Story = {
  name: 'Auction Mode — Conditional Fields',
  decorators: [
    (Story) => (
      <div>
        <p
          style={{
            marginBottom: '1rem',
            fontSize: '0.8125rem',
            color: 'var(--color-text-2, #888)',
            fontStyle: 'italic',
          }}
        >
          Click "Live Drop" or "Fixed Price" to see the Inventory Count field.
          Click "Open Bidding" to see the informational note. "Timed Auction"
          shows the Duration field.
        </p>
        <Story />
      </div>
    ),
  ],
};

/**
 * Mobile viewport — verifies the form layout at narrow widths.
 */
export const Mobile: Story = {
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
  },
};
