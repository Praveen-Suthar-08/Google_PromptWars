import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AccessibilityState {
  wheelchairMode: boolean;
  highContrast: boolean;
  largeFont: boolean;
  toggleWheelchairMode: () => void;
  toggleHighContrast: () => void;
  toggleLargeFont: () => void;
}

export const useAccessibilityStore = create<AccessibilityState>()(
  persist(
    (set) => ({
      wheelchairMode: false,
      highContrast: false,
      largeFont: false,
      toggleWheelchairMode: () => set((state) => ({ wheelchairMode: !state.wheelchairMode })),
      toggleHighContrast: () => set((state) => ({ highContrast: !state.highContrast })),
      toggleLargeFont: () => set((state) => ({ largeFont: !state.largeFont })),
    }),
    {
      name: 'accessibility-storage',
    }
  )
);
