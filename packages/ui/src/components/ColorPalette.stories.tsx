import type { Meta, StoryObj } from '@storybook/react';
import { ColorPalette } from './ColorPalette';

const meta = {
  title: 'Components/ColorPalette',
  component: ColorPalette,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <div style={{ width: 500 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ColorPalette>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    colors: [
      { hex: '#1a1a2e', coverage_pct: 25 },
      { hex: '#16213e', coverage_pct: 20 },
      { hex: '#0f3460', coverage_pct: 15 },
      { hex: '#e94560', coverage_pct: 12 },
      { hex: '#533483', coverage_pct: 10 },
      { hex: '#f5f5f5', coverage_pct: 8 },
      { hex: '#fca311', coverage_pct: 5 },
      { hex: '#14213d', coverage_pct: 3 },
      { hex: '#e5e5e5', coverage_pct: 2 },
    ],
  },
};

export const TwoColors: Story = {
  args: {
    colors: [
      { hex: '#000000', coverage_pct: 60 },
      { hex: '#ffffff', coverage_pct: 40 },
    ],
  },
};

export const ManySmallSwatches: Story = {
  args: {
    colors: Array.from({ length: 32 }, (_, i) => ({
      hex: `hsl(${(i * 360) / 32}, 70%, 50%)`,
      coverage_pct: 100 / 32,
    })),
  },
};
