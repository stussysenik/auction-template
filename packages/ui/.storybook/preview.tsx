/**
 * Storybook preview configuration.
 *
 * Applies the Lightning design system tokens by default (light mode).
 * A theme toolbar lets you switch between Lightning (light) and Lightning Dark.
 */

import React from 'react';
import { definePreview, type Preview } from '@storybook/react-vite';
import { ThemeProvider } from '../src/components/ThemeProvider';
import '../src/tokens/base.css';
import '../src/index.css';

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Global theme for components',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: [
          { value: 'Default', title: 'Lightning' },
          { value: 'Dark Mode', title: 'Lightning Dark' },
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
