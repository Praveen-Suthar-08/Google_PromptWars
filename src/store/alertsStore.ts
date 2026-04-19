import { create } from 'zustand';

export interface Alert {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  time: string;
}

interface AlertsState {
  alerts: Alert[];
  addAlert: (alert: Omit<Alert, 'id'>) => void;
  dismissAlert: (id: string) => void;
}

export const useAlertsStore = create<AlertsState>((set) => ({
  alerts: [
    {
      id: '1',
      title: 'Gate B is less crowded',
      message: 'Consider switching to Gate B for a faster entry. Wait time is currently 5 mins.',
      type: 'info',
      time: '2 mins ago'
    },
    {
      id: '2',
      title: 'Weather Advisory',
      message: 'Light rain expected in 30 minutes. Covered seating is available in sections 200-250.',
      type: 'warning',
      time: '15 mins ago'
    },
    {
      id: '3',
      title: 'Section 112 Concessions',
      message: 'Wait time is under 3 mins! Grab a snack before the game starts.',
      type: 'success',
      time: '1 hour ago'
    }
  ],
  addAlert: (alert) => {
    const id = Math.random().toString(36).substring(2, 9);
    set((state) => ({
      alerts: [{ ...alert, id }, ...state.alerts],
    }));
  },
  dismissAlert: (id) => {
    set((state) => ({
      alerts: state.alerts.filter(a => a.id !== id),
    }));
  },
}));
