import { useState, useEffect } from 'react';

interface GeolocationState {
  coordinates: { lat: number; lng: number } | null;
  error: string | null;
  loading: boolean;
}

// Mock location inside the stadium (Section 112)
const MOCK_LOCATION = { lat: 40.8125, lng: -74.0750 };

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    coordinates: MOCK_LOCATION, // Default to stadium mock immediately for instant UI response
    error: null,
    loading: true,
  });

  useEffect(() => {
    if (!navigator.geolocation) {
      setState(s => ({
        ...s,
        error: 'Geolocation is not supported by your browser.',
        loading: false,
      }));
      return;
    }

    // Get an immediate position fix for faster response
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          coordinates: {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          },
          error: null,
          loading: false,
        });
      },
      null,
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setState({
          coordinates: {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          },
          error: null,
          loading: false,
        });
      },
      (error) => {
        // Silently handle timeouts to avoid confusing users with technical console warnings
        setState(s => ({
          ...s,
          error: error.message,
          loading: false,
        }));
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 30000,
      }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  return state;
}
