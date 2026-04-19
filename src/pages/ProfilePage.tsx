import { useState, useEffect } from 'react';
import { useAccessibilityStore } from '../store/accessibilityStore';
import { Settings, User, Accessibility, LogOut, ShieldAlert, Edit2, Save, X, Ticket, Tablet, BellRing, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { auth } from '../services/firebase';
import { signOut, onAuthStateChanged, User as FirebaseUser, updateProfile } from 'firebase/auth';
import { useNotificationStore } from '../store/notificationStore';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../utils/cn';

export function ProfilePage() {
  const { 
    wheelchairMode, toggleWheelchairMode,
    highContrast, toggleHighContrast,
    largeFont, toggleLargeFont
  } = useAccessibilityStore();
  const { addToast } = useNotificationStore();
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editTicket, setEditTicket] = useState('Section 112, Row F, Seat 4');
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setEditName(currentUser.displayName || '');
        setEditPhone('555-0123');
        setEditTicket('Section 112, Row F, Seat 4');
      }
    });
    return () => unsubscribe();
  }, []);

  const handleSaveProfile = async () => {
    if (!auth.currentUser) return;
    try {
      await updateProfile(auth.currentUser, {
        displayName: editName
      });
      setUser({ ...auth.currentUser } as FirebaseUser);
      addToast('Profile updated successfully!', 'success');
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      addToast('Failed to update profile', 'error');
    }
  };

  const handleSignOut = async () => {
    if (!auth) {
      addToast('Auth is not initialized', 'error');
      return;
    }
    try {
      await signOut(auth);
      addToast('Signed out successfully. A new anonymous session will begin.', 'success');
      setTimeout(() => {
        window.location.href = '/';
      }, 1500);
    } catch (error) {
      console.error('Error signing out:', error);
      addToast('Failed to sign out', 'error');
    }
  };

  const isAnonymous = user?.isAnonymous ?? true;

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="flex flex-col gap-10 p-0 pb-48 min-h-screen bg-zinc-950 text-zinc-100 overflow-x-hidden relative items-center">
      {/* Immersive Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[10%] left-[-10%] w-[400px] h-[400px] bg-[#00C853] opacity-[0.03] blur-[120px] rounded-full" />
        <div className="absolute bottom-[10%] right-[-10%] w-[400px] h-[400px] bg-[#06b6d4] opacity-[0.02] blur-[120px] rounded-full" />
      </div>

      <div className="w-full flex flex-col gap-10">
        <header className="pt-16 pb-8 px-6 relative z-10 flex flex-col items-center text-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative group mb-6"
        >
          <div className="absolute inset-0 bg-[#00C853] opacity-20 blur-2xl rounded-full group-hover:opacity-40 transition-opacity" />
          {user?.photoURL ? (
            <img src={user.photoURL} alt="Profile" className="w-32 h-32 rounded-full border-4 border-zinc-900 relative z-10 shadow-2xl" referrerPolicy="no-referrer" />
          ) : (
            <div className="w-32 h-32 bg-zinc-900 rounded-full flex items-center justify-center text-zinc-500 border-4 border-zinc-900 relative z-10 ring-1 ring-white/10 shadow-2xl">
              <User size={64} aria-hidden="true" />
            </div>
          )}
          {!isAnonymous && (
            <div className="absolute bottom-0 right-0 bg-[#00C853] text-zinc-950 p-2 rounded-full border-4 border-zinc-950 z-20 shadow-lg">
              <CheckCircle2 size={16} />
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h1 className="text-4xl font-black text-white uppercase italic tracking-tighter leading-none mb-1">
            {user?.displayName || (isAnonymous ? 'Guest Access' : 'User')}
          </h1>
          <div className="flex items-center justify-center gap-2">
            <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">
              Unit ID: {user?.uid.substring(0, 8).toUpperCase() || 'ANON-SESSION'}
            </span>
            <div className="w-1 h-1 rounded-full bg-[#00C853] animate-pulse" />
          </div>
        </motion.div>
      </header>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-12 px-6 relative z-10"
      >
        {/* Profile Card Section */}
        <motion.section variants={item} className="space-y-6">
          <div className="flex items-center gap-4">
            <h2 className="text-[11px] font-black text-zinc-600 uppercase tracking-[0.4em] italic whitespace-nowrap">Identity Matrix</h2>
            <div className="h-[1px] w-full bg-zinc-900" />
            {!isEditing ? (
              <button 
                onClick={() => setIsEditing(true)}
                className="text-[10px] font-black uppercase text-[#00C853] tracking-widest hover:brightness-125 transition-all flex items-center gap-1.5"
              >
                <Edit2 size={12} /> Mod
              </button>
            ) : (
              <div className="flex gap-4">
                <button 
                  onClick={() => setIsEditing(false)}
                  className="text-[10px] font-black uppercase text-zinc-500 tracking-widest hover:text-white"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSaveProfile}
                  className="text-[10px] font-black uppercase text-[#00C853] tracking-widest "
                >
                  Save Sync
                </button>
              </div>
            )}
          </div>

          <div className="bg-zinc-900/60 backdrop-blur-md border border-white/5 rounded-[32px] p-8 space-y-8 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity">
              <Sparkles size={120} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
              <div className="space-y-2">
                <label className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.2em]">Verified Handle</label>
                {isEditing ? (
                  <input 
                    type="text" 
                    value={editName} 
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full bg-zinc-950 border border-white/10 rounded-2xl px-5 py-3 text-lg font-bold text-white focus:border-[#00C853] outline-none transition-all italic tracking-tight"
                  />
                ) : (
                  <div className="text-xl font-black text-white italic tracking-tight">{user?.displayName || 'GUEST-01'}</div>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.2em]">Comm Channel</label>
                {isEditing ? (
                  <input 
                    type="tel" 
                    value={editPhone} 
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full bg-zinc-950 border border-white/10 rounded-2xl px-5 py-3 text-lg font-bold text-white focus:border-[#00C853] outline-none transition-all italic tracking-tight"
                  />
                ) : (
                  <div className="text-xl font-black text-white italic tracking-tight">{editPhone || 'SECURED'}</div>
                )}
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.2em]">Deployment Zone (Ticket)</label>
                {isEditing ? (
                  <input 
                    type="text" 
                    value={editTicket} 
                    onChange={(e) => setEditTicket(e.target.value)}
                    className="w-full bg-zinc-950 border border-white/10 rounded-2xl px-5 py-3 text-lg font-bold text-white focus:border-[#00C853] outline-none transition-all italic tracking-tight"
                  />
                ) : (
                  <div className="flex items-center gap-3 bg-zinc-950/40 p-5 rounded-3xl border border-white/5">
                    <div className="bg-[#00C853]/10 p-2.5 rounded-2xl text-[#00C853]">
                      <Ticket size={24} />
                    </div>
                    <div className="text-2xl font-black text-white italic tracking-tighter uppercase">{editTicket}</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.section>

        {/* Settings Grid */}
        <motion.section variants={item} className="space-y-6">
          <div className="flex items-center gap-4">
            <h2 className="text-[11px] font-black text-zinc-600 uppercase tracking-[0.4em] italic whitespace-nowrap">Interface Customization</h2>
            <div className="h-[1px] w-full bg-zinc-900" />
            <div className="flex items-center gap-2 text-[#00C853]">
               <Accessibility size={12} />
               <span className="text-[10px] font-black uppercase tracking-widest tracking-widest">Active</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Wheelchair */}
            <label className={cn(
              "p-6 rounded-[28px] border transition-all duration-300 cursor-pointer group relative overflow-hidden",
              wheelchairMode ? "bg-[#00C853] border-[#00C853] text-zinc-950" : "bg-zinc-900/40 border-white/5 text-zinc-100 hover:bg-zinc-800"
            )}>
              <input type="checkbox" className="sr-only" checked={wheelchairMode} onChange={toggleWheelchairMode} />
              <div className="flex flex-col gap-4 relative z-10">
                <div className={cn("p-2 rounded-xl w-fit", wheelchairMode ? "bg-zinc-950/20" : "bg-zinc-800 text-[#00C853]")}>
                  <Accessibility size={20} />
                </div>
                <div>
                   <div className="text-sm font-black uppercase tracking-tight italic">Assist Routes</div>
                   <div className={cn("text-[10px] font-bold uppercase tracking-widest opacity-60", wheelchairMode ? "text-zinc-950" : "text-zinc-500")}>Wheelchair Prioritized</div>
                </div>
              </div>
            </label>

            {/* High Contrast */}
            <label className={cn(
              "p-6 rounded-[28px] border transition-all duration-300 cursor-pointer group relative overflow-hidden",
              highContrast ? "bg-[#06b6d4] border-[#06b6d4] text-zinc-950" : "bg-zinc-900/40 border-white/5 text-zinc-100 hover:bg-zinc-800"
            )}>
              <input type="checkbox" className="sr-only" checked={highContrast} onChange={toggleHighContrast} />
              <div className="flex flex-col gap-4 relative z-10">
                <div className={cn("p-2 rounded-xl w-fit", highContrast ? "bg-zinc-950/20" : "bg-zinc-800 text-[#06b6d4]")}>
                  <Sparkles size={20} />
                </div>
                <div>
                   <div className="text-sm font-black uppercase tracking-tight italic">Luminance Boost</div>
                   <div className={cn("text-[10px] font-bold uppercase tracking-widest opacity-60", highContrast ? "text-zinc-950" : "text-zinc-500")}>High Contrast Output</div>
                </div>
              </div>
            </label>

            {/* Large Font */}
            <label className={cn(
              "p-6 rounded-[28px] border transition-all duration-300 cursor-pointer group relative overflow-hidden",
              largeFont ? "bg-zinc-100 border-zinc-100 text-zinc-950" : "bg-zinc-900/40 border-white/5 text-zinc-100 hover:bg-zinc-800"
            )}>
              <input type="checkbox" className="sr-only" checked={largeFont} onChange={toggleLargeFont} />
              <div className="flex flex-col gap-4 relative z-10">
                <div className={cn("p-2 rounded-xl w-fit", largeFont ? "bg-zinc-950/20" : "bg-zinc-800 text-zinc-100")}>
                  <Tablet size={20} />
                </div>
                <div>
                   <div className="text-sm font-black uppercase tracking-tight italic">Expanded Type</div>
                   <div className={cn("text-[10px] font-bold uppercase tracking-widest opacity-60", largeFont ? "text-zinc-950" : "text-zinc-500")}>Macro Typography</div>
                </div>
              </div>
            </label>
          </div>
        </motion.section>

        {/* Global Controls */}
        <motion.section variants={item} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button 
            onClick={() => navigate('/admin')}
            className="group p-8 bg-zinc-900/40 border border-white/5 rounded-[32px] hover:border-amber-500/30 hover:bg-amber-950/10 transition-all flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              <div className="bg-amber-500/10 p-3 rounded-2xl text-amber-500 group-hover:scale-110 transition-transform">
                <ShieldAlert size={24} />
              </div>
              <div className="text-left">
                <div className="text-sm font-black uppercase italic tracking-tight text-white group-hover:text-amber-500 transition-colors">Admin Core</div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Venue Operations Toggle</div>
              </div>
            </div>
            <ArrowRight size={20} className="text-zinc-700 group-hover:text-amber-500 group-hover:translate-x-1 transition-all" />
          </button>

          {!isAnonymous && (
            <button 
              onClick={handleSignOut}
              className="group p-8 bg-zinc-900/40 border border-white/5 rounded-[32px] hover:border-red-500/30 hover:bg-red-950/10 transition-all flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="bg-red-500/10 p-3 rounded-2xl text-red-500 group-hover:scale-110 transition-transform">
                  <LogOut size={24} />
                </div>
                <div className="text-left">
                  <div className="text-sm font-black uppercase italic tracking-tight text-white group-hover:text-red-500 transition-colors">Terminate Session</div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Secure Vault Lock</div>
                </div>
              </div>
              <ArrowRight size={20} className="text-zinc-700 group-hover:text-red-500 group-hover:translate-x-1 transition-all" />
            </button>
          )}
        </motion.section>
      </motion.div>
      </div>
    </div>
  );
}
