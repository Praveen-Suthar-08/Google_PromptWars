import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MapOverlay } from './MapOverlay';

// Mock the Google Maps API hook
vi.mock('@react-google-maps/api', () => ({
  useLoadScript: () => ({
    isLoaded: true,
    loadError: null,
  }),
  GoogleMap: ({ children }: { children: React.ReactNode }) => <div data-testid="google-map">{children}</div>,
  HeatmapLayer: () => <div data-testid="heatmap-layer" />,
}));

describe('MapOverlay', () => {
  it('should render the map when loaded', () => {
    // Mock window.google
    window.google = {
      maps: {
        LatLng: vi.fn(),
      }
    } as any;

    render(<MapOverlay heatmapData={[{ lat: 0, lng: 0, weight: 1 }]} center={{ lat: 0, lng: 0 }} />);
    expect(screen.getByTestId('google-map')).toBeInTheDocument();
  });
});
