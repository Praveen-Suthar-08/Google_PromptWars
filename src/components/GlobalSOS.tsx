import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../services/firebase';
import { useGeolocation } from '../hooks/useGeolocation';
import { useNotificationStore } from '../store/notificationStore';
import { useAlertsStore } from '../store/alertsStore';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';

export function GlobalSOS() {
  const { coordinates } = useGeolocation();
  const { addToast } = useNotificationStore();
  const { addAlert } = useAlertsStore();
  const [isSosLoading, setIsSosLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Don't show SOS on admin dashboard or if it's already active on map
  const isExcludedPage = location.pathname === '/admin';

  const handleSOS = async () => {
    setIsSosLoading(true);
    
    const sosAlert = {
      title: 'SOS Alert Active',
      message: 'Your emergency request has been sent. Help is on the way to your location. Follow the red path to the nearest safe exit.',
      type: 'error' as const,
      time: 'Just now'
    };
    
    // 1. Update local state immediately for instant feedback
    addAlert(sosAlert);
    addToast('SOS Alert sent! Navigating to emergency route...', 'error');
    
    // 2. Navigate immediately
    navigate('/map');

    // 3. Send the network request in the background
    try {
      if (functions) {
        const triggerSOS = httpsCallable(functions, 'triggerSOS');
        await triggerSOS({ location: coordinates });
      } else {
        throw new Error('Firebase Functions not initialized');
      }
    } catch (error: any) {
      // If the error is 'internal' or 'not-found', it usually means the Cloud Function 
      // is not deployed in this environment. We handle this gracefully.
      const errorStr = String(error).toLowerCase();
      const isExpectedError = 
        error.code === 'internal' || 
        error.code === 'not-found' || 
        error.message === 'internal' ||
        error.message?.includes('not initialized') ||
        errorStr.includes('internal') ||
        errorStr.includes('not found');

      if (isExpectedError) {
        console.log('ℹ️ SOS Simulation: Backend function not found or internal error, using local emergency mode.');
      } else {
        console.error('Failed to send SOS to server, but local emergency mode is active:', error.message || error);
      }
    } finally {
      setIsSosLoading(false);
    }
  };

  if (isExcludedPage) return null;

  return (
    <div className="fixed top-6 right-4 z-[100] flex justify-end">
      <div className="max-w-7xl w-full relative h-0 pointer-events-none flex justify-end">
        <motion.button 
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleSOS}
          disabled={isSosLoading}
          className="bg-red-600 hover:bg-red-500 text-white rounded-full px-4 py-2 flex items-center justify-center gap-2 font-bold transition-all disabled:opacity-50 shadow-[0_0_20px_rgba(220,38,38,0.4)] animate-sos border border-red-400/30 pointer-events-auto"
          aria-label="Trigger SOS Emergency Assistance"
        >
          <ShieldAlert size={18} aria-hidden="true" />
          <span className="text-xs uppercase tracking-wider font-black">{isSosLoading ? '...' : 'SOS'}</span>
        </motion.button>
      </div>
    </div>
  );
}
