import React, { useState, useEffect } from 'react';
import { Users, AlertTriangle, ShieldAlert, Activity, BarChart3, LogIn } from 'lucide-react';
import { useDocument } from '../hooks/useDocument';
import { useAlertsStore } from '../store/alertsStore';
import { useNotificationStore } from '../store/notificationStore';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs, writeBatch, doc } from 'firebase/firestore';
import { db, auth, signInWithGoogle } from '../services/firebase';

const mockAnalyticsData = [
  { time: '16:00', attendees: 12000 },
  { time: '17:00', attendees: 25000 },
  { time: '18:00', attendees: 45000 },
  { time: '19:00', attendees: 62450 },
  { time: '20:00', attendees: 65000 },
  { time: '21:00', attendees: 64000 },
];

export function AdminDashboard() {
  const { data: globalStats } = useDocument<{ attendees: number }>('stats/live');
  const { addAlert } = useAlertsStore();
  const { addToast } = useNotificationStore();
  const [isUnlocked, setIsUnlocked] = useState<boolean | null>(null);
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [adminKey, setAdminKey] = useState('');
  const [user, setUser] = useState(auth?.currentUser);
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = auth.onAuthStateChanged((u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    // Check if already verified in this session
    const isVerified = sessionStorage.getItem('venueflow_admin_verified') === 'true';
    if (isVerified) {
      setIsUnlocked(true);
    } else {
      setShowKeyInput(true);
    }

    // Cleanup: Clear verification when leaving the dashboard
    return () => {
      sessionStorage.removeItem('venueflow_admin_verified');
    };
  }, []);

  const handleKeySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const secretKey = import.meta.env.VITE_ADMIN_SECRET_KEY;
    
    if (adminKey === secretKey && secretKey) {
      setIsUnlocked(true);
      setShowKeyInput(false);
      sessionStorage.setItem('venueflow_admin_verified', 'true');
      addToast('Admin panel unlocked via Secret Key', 'success');
    } else {
      addToast('Invalid Admin Secret Key', 'error');
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await signInWithGoogle();
      addToast('Identity verified via Google', 'success');
    } catch (err) {
      addToast('Identity verification failed', 'error');
    }
  };

  if (isUnlocked === null && !showKeyInput) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-zinc-950">
        <div className="animate-pulse text-[#00C853] font-bold tracking-widest uppercase">Verifying Credentials...</div>
      </div>
    );
  }

  if (showKeyInput && !isUnlocked) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-zinc-950 p-6 text-center">
        <div className="w-20 h-20 bg-[#00C853]/10 rounded-full flex items-center justify-center mb-6 border border-[#00C853]/20">
          <ShieldAlert size={40} className="text-[#00C853]" />
        </div>
        <h1 className="text-2xl font-black text-white mb-2 uppercase italic tracking-tighter">Admin Access Required</h1>
        <p className="text-zinc-400 max-w-xs mb-8 text-sm">
          Please enter the master secret key to unlock the Organizer Control Panel.
        </p>
        
        <form onSubmit={handleKeySubmit} className="w-full max-w-xs flex flex-col gap-4">
          <input 
            type="password"
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            placeholder="Enter Secret Key"
            className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-4 text-white focus:outline-none focus:border-[#00C853] transition-colors text-center tracking-[0.5em]"
            autoFocus
          />
          <button 
            type="submit"
            className="w-full py-4 bg-[#00C853] text-zinc-950 rounded-2xl font-black uppercase tracking-tighter shadow-[0_0_20px_rgba(0,200,83,0.2)] hover:bg-[#00e65f] transition-all active:scale-95"
          >
            Unlock Dashboard
          </button>
          <button 
            type="button"
            onClick={() => navigate('/')}
            className="w-full py-4 bg-zinc-900 hover:bg-zinc-800 text-white rounded-2xl font-bold transition-all border border-white/5"
          >
            Cancel
          </button>
        </form>
      </div>
    );
  }

  const handleTriggerEmergency = () => {
    addAlert({
      title: 'EMERGENCY EVACUATION',
      message: 'Please proceed to the nearest exit immediately. Follow staff instructions.',
      type: 'error',
      time: 'Just now'
    });
    addToast('Emergency alert broadcasted to all users.', 'error');
  };

  const handleGateClosure = () => {
    addAlert({
      title: 'Gate A Closed',
      message: 'Gate A is temporarily closed due to high capacity. Please use Gate B or C.',
      type: 'warning',
      time: 'Just now'
    });
    addToast('Gate closure alert broadcasted.', 'warning');
  };

  return (
    <div className="flex flex-col gap-6 p-0 pb-48 min-h-screen bg-zinc-950 text-zinc-100">
      <div className="w-full flex flex-col gap-6">
      <header className="pt-8 px-6 flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <ShieldAlert className="text-[#00C853]" />
            Organizer Control Panel
          </h1>
          <p className="text-zinc-400">Live monitoring & emergency controls</p>
        </div>
        {!user ? (
          <button 
            onClick={handleGoogleLogin}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold transition-all"
          >
            <LogIn size={14} /> Verify Identity
          </button>
        ) : (
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-bold text-[#00C853] uppercase tracking-widest">Verified Admin</span>
            <span className="text-[10px] text-zinc-400">{user.email}</span>
          </div>
        )}
      </header>

      <div className="grid grid-cols-2 gap-4 px-6">
        <div className="bg-zinc-900 rounded-xl p-4 border border-zinc-800">
          <div className="flex items-center gap-2 text-zinc-400 mb-2">
            <Users size={18} />
            <span className="text-sm font-medium">Active Users</span>
          </div>
          <div className="text-3xl font-bold text-white tracking-tighter">
            {globalStats?.attendees?.toLocaleString() || '62,450'}
          </div>
          <div className="text-xs text-[#00C853] mt-1 flex items-center gap-1">
            <Activity size={12} /> Live
          </div>
        </div>
        
        <div className="bg-zinc-900 rounded-xl p-4 border border-zinc-800">
          <div className="flex items-center gap-2 text-zinc-400 mb-2">
            <AlertTriangle size={18} />
            <span className="text-sm font-medium">Active Alerts</span>
          </div>
          <div className="text-3xl font-bold text-white">3</div>
          <div className="text-xs text-zinc-400 mt-1">Across all zones</div>
        </div>
      </div>

      <section className="bg-zinc-900/50 backdrop-blur-md rounded-3xl p-6 mx-6 border border-white/10 shadow-xl">
        <h2 className="text-sm font-black text-zinc-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
          <BarChart3 size={18} className="text-[#00C853]" />
          Crowd Analytics
        </h2>
        <div className="w-full h-[250px] relative">
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={mockAnalyticsData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis 
                dataKey="time" 
                stroke="#52525b" 
                fontSize={10} 
                tickLine={false}
                axisLine={false}
                dy={10}
              />
              <YAxis 
                stroke="#52525b" 
                fontSize={10} 
                tickLine={false}
                axisLine={false}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#09090b', 
                  border: '1px solid rgba(255,255,255,0.1)', 
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}
                itemStyle={{ color: '#00C853' }}
                cursor={{ stroke: '#00C853', strokeWidth: 1, strokeDasharray: '4 4' }}
              />
              <Line 
                type="monotone" 
                dataKey="attendees" 
                stroke="#00C853" 
                strokeWidth={4} 
                dot={{ fill: '#00C853', strokeWidth: 2, r: 4, stroke: '#09090b' }} 
                activeDot={{ r: 6, strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="px-6">
        <h2 className="text-lg font-bold text-white mb-4">Quick Actions</h2>
        <div className="grid gap-3">
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleGateClosure}
            className="w-full bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-500 border border-yellow-500/20 rounded-xl p-4 flex items-center justify-between font-medium transition-colors shadow-[0_0_15px_rgba(234,179,8,0.1)]"
          >
            Simulate Gate Closure
            <AlertTriangle size={18} />
          </motion.button>
          
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleTriggerEmergency}
            className="relative w-full bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 rounded-xl p-4 flex items-center justify-between font-bold transition-colors overflow-hidden shadow-[0_0_15px_rgba(239,68,68,0.1)]"
          >
            <span className="relative z-10">Trigger Emergency Alert</span>
            <ShieldAlert size={18} className="relative z-10" />
            <span className="absolute inset-0 bg-red-500/5 animate-pulse"></span>
          </motion.button>
        </div>
      </section>
      </div>
    </div>
  );
}
