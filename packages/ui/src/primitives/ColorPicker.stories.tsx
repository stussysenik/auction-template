import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ColorPicker } from './ColorPicker';

const meta = {
  title: 'Primitives/ColorPicker',
  component: ColorPicker,
  parameters: { layout: 'centered' },
  argTypes: {
    value: { control: 'color' },
    label: { control: 'text' },
  },
} satisfies Meta<typeof ColorPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/* Interactive wrapper so the picker stays controlled */
function ControlledPicker(props: React.ComponentProps<typeof ColorPicker>) {
  const [color, setColor] = useState(props.value);
  return <ColorPicker {...props} value={color} onChange={setColor} />;
}

export const Default: Story = {
  args: { value: '#1A1A1A', label: 'Text Color' },
  render: (args) => <ControlledPicker {...args} />,
};

export const WithPresetValue: Story = {
  args: { value: '#39FF14', label: 'Accent Color' },
  render: (args) => <ControlledPicker {...args} />,
};

export const WithReset: Story = {
  args: {
    value: '#DC2626',
    label: 'Error Color',
    onReset: () => {},
  },
  render: (args) => {
    const [color, setColor] = useState(args.value);
    return (
      <ColorPicker
        {...args}
        value={color}
        onChange={setColor}
        onReset={() => setColor('#DC2626')}
      />
    );
  },
};

export const ErrorState: Story = {
  args: { value: '#1A1A1A', label: 'Background' },
  render: (args) => {
    /* Start with an intentionally invalid value in the text field */
    return <ColorPicker {...args} onChange={() => {}} />;
  },
};

export const DarkBackground: Story = {
  args: { value: '#F0F0F0', label: 'Surface Color' },
  parameters: {
    backgrounds: { default: 'dark' },
  },
  decorators: [
    (Story) => (
      <div data-theme="dark" style={{ padding: '2rem' }}>
        <Story />
      </div>
    ),
  ],
  render: (args) => <ControlledPicker {...args} />,
};
