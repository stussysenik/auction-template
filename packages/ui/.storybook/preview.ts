import { definePreview } from '@storybook/react-vite';
import '../src/tokens/base.css';

export const preview = definePreview({
  addons: [],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
});
