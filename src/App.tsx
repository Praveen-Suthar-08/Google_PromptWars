import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { TacticalOverview } from './pages/TacticalOverview';
import { MapPage } from './pages/MapPage';
import { GatesPage } from './pages/GatesPage';
import { AlertsPage } from './pages/AlertsPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminDashboard } from './pages/AdminDashboard';
import { BottomNav } from './components/BottomNav';
import { ToastContainer } from './components/ToastContainer';
import { loginAnonymously } from './services/firebase';
import { useAccessibilityStore } from './store/accessibilityStore';
import { useNotificationStore } from './store/notificationStore';
import { cn } from './utils/cn';

import { GlobalSOS } from './components/GlobalSOS';

export default function App() {
  const { highContrast, largeFont } = useAccessibilityStore();
  const { addToast } = useNotificationStore();

  useEffect(() => {
    loginAnonymously();
    
    // Force Service Worker update/cleanup
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const registration of registrations) {
          registration.update();
        }
      });
    }

    // NUCLEAR CACHE PURGE - STABLE 1.3
    const CACHE_KEY = 'vf_cache_purge_final_13';
    if (!localStorage.getItem(CACHE_KEY)) {
      localStorage.setItem(CACHE_KEY, 'true');
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistrations().then((registrations) => {
          for (const registration of registrations) {
            registration.unregister();
          }
        });
      }
      caches.keys().then((names) => {
        for (let name of names) caches.delete(name);
      });
      window.location.reload();
    }
  }, []);

  return (
    <div className={cn(
      "flex flex-col min-h-screen bg-zinc-950 text-zinc-100 font-sans antialiased selection:bg-[#00C853]/30",
      highContrast && "contrast-125",
      largeFont && "text-lg"
    )}>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:p-4 focus:bg-[#00C853] focus:text-zinc-950 focus:font-bold focus:rounded-lg">
        Skip to main content
      </a>
      <Router>
        <GlobalSOS />
        <main id="main-content" className="flex-1 flex flex-col">
          <Routes>
            <Route path="/" element={<TacticalOverview />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/gates" element={<GatesPage />} />
            <Route path="/alerts" element={<AlertsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </main>
        <BottomNav />
      </Router>
      <ToastContainer />
    </div>
  );
}
