import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { DashboardLayout } from './DashboardLayout';

/**
 * DashboardLayout uses NavLink and Outlet from react-router-dom, so every story
 * needs a MemoryRouter with routes configured. We render the layout as the
 * parent route and slot placeholder content into the <Outlet />.
 */
const meta: Meta<typeof DashboardLayout> = {
  title: 'Components/DashboardLayout',
  component: DashboardLayout,
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/dashboard" element={<Story />}>
            <Route
              index
              element={
                <div style={{ padding: '2rem' }}>
                  <h2 style={{ margin: 0, marginBottom: '1rem', fontSize: '1.25rem' }}>
                    Overview
                  </h2>
                  <p style={{ color: 'var(--color-text-2, #666)' }}>
                    Mock outlet content — this is where DashboardOverview would render.
                  </p>
                </div>
              }
            />
            <Route
              path="artworks"
              element={
                <div style={{ padding: '2rem' }}>
                  <h2 style={{ margin: 0, marginBottom: '1rem', fontSize: '1.25rem' }}>
                    Artworks
                  </h2>
                  <p style={{ color: 'var(--color-text-2, #666)' }}>
                    Mock outlet content — artwork list would appear here.
                  </p>
                </div>
              }
            />
            <Route
              path="profile"
              element={
                <div style={{ padding: '2rem' }}>
                  <h2 style={{ margin: 0, marginBottom: '1rem', fontSize: '1.25rem' }}>
                    Profile
                  </h2>
                  <p style={{ color: 'var(--color-text-2, #666)' }}>
                    Mock outlet content — profile editor would appear here.
                  </p>
                </div>
              }
            />
          </Route>
        </Routes>
      </MemoryRouter>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

/** Default: sidebar visible, Overview route active. */
export const Default: Story = {};

/** Artworks route active — shows the "Artworks" nav link as active. */
export const ArtworksActive: Story = {
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={['/dashboard/artworks']}>
        <Routes>
          <Route path="/dashboard" element={<Story />}>
            <Route
              path="artworks"
              element={
                <div style={{ padding: '2rem' }}>
                  <h2 style={{ margin: 0, marginBottom: '1rem', fontSize: '1.25rem' }}>
                    Artworks
                  </h2>
                  <p style={{ color: 'var(--color-text-2, #666)' }}>
                    Artworks nav link is active.
                  </p>
                </div>
              }
            />
          </Route>
        </Routes>
      </MemoryRouter>
    ),
  ],
};

/** Mobile viewport — sidebar collapses into a horizontal top bar. */
export const Mobile: Story = {
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
  },
};
