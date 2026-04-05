/**
 * Storybook preview configuration.
 *
 * Adds a global theme switcher toolbar so every story can be previewed in
 * any of the three built-in white-label themes without touching story code.
 */

import React from 'react';
import { definePreview, type Preview } from '@storybook/react-vite';
import { ThemeProvider } from '../src/components/ThemeProvider';
import '../src/tokens/base.css';

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Global theme for components',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: [
          { value: 'Default', title: 'Default' },
          { value: 'Warm Gallery', title: 'Warm Gallery' },
          { value: 'Dark Mode', title: 'Dark Mode' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'Default',
  },
  decorators: [
    (Story, context) => (
      <ThemeProvider theme={context.globals['theme'] ?? 'Default'}>
        <Story />
      </ThemeProvider>
    ),
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default definePreview(preview);
