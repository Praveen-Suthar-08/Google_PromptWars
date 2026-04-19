import { Bell, AlertTriangle, Info, ShieldAlert, CheckCircle2, XCircle, ArrowRight, Eye, Trash2, Clock } from 'lucide-react';
import { cn } from '../utils/cn';
import { useAlertsStore } from '../store/alertsStore';
import { useNotificationStore } from '../store/notificationStore';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';

export function AlertsPage() {
  const { alerts, dismissAlert } = useAlertsStore();
  const { addToast } = useNotificationStore();
  const navigate = useNavigate();

  const getAlertStyles = (type: string) => {
    switch (type) {
      case 'warning':
        return {
          bg: 'bg-amber-950/20',
          border: 'border-amber-500/30',
          text: 'text-amber-400',
          accent: 'bg-amber-500',
          icon: <AlertTriangle size={20} className="text-amber-500" />
        };
      case 'error':
        return {
          bg: 'bg-red-950/20',
          border: 'border-red-500/30',
          text: 'text-red-400',
          accent: 'bg-red-500',
          icon: <ShieldAlert size={20} className="text-red-500" />
        };
      case 'success':
        return {
          bg: 'bg-emerald-950/20',
          border: 'border-emerald-500/30',
          text: 'text-emerald-400',
          accent: 'bg-emerald-500',
          icon: <CheckCircle2 size={20} className="text-emerald-500" />
        };
      default:
        return {
          bg: 'bg-blue-950/20',
          border: 'border-blue-500/30',
          text: 'text-blue-400',
          accent: 'bg-blue-500',
          icon: <Info size={20} className="text-blue-500" />
        };
    }
  };

  return (
    <div className="flex flex-col gap-10 p-0 pb-48 min-h-screen bg-zinc-950 text-zinc-100 overflow-x-hidden relative items-center">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-5%] left-[-5%] w-[400px] h-[400px] bg-red-600 opacity-[0.03] blur-[100px] rounded-full" />
      </div>

      <div className="w-full flex flex-col gap-10">
        <header className="pt-12 px-6 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          <div className="flex items-center gap-3">
            <h1 className="text-4xl font-black text-white uppercase italic tracking-tighter">System<span className="text-amber-500">Alerts</span></h1>
            <div className="bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded text-[9px] font-black text-amber-500 uppercase tracking-widest leading-none">
              Live Feed
            </div>
          </div>
          <p className="text-zinc-500 text-xs font-bold uppercase tracking-[0.2em] flex items-center gap-2">
            <Clock size={12} /> Real-time Security & Intelligence Notifications
          </p>
        </motion.div>
      </header>

      <div className="flex flex-col gap-6 relative z-10 w-full px-6">
        {alerts.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 bg-zinc-900/40 border border-white/5 rounded-[32px] text-center"
          >
            <div className="w-16 h-16 bg-zinc-910 p-4 rounded-full border border-white/5 mb-4 text-zinc-600">
              <CheckCircle2 size="100%" />
            </div>
            <h3 className="text-lg font-bold text-white">All Clear</h3>
            <p className="text-zinc-500 text-sm">No active alerts at this time.</p>
          </motion.div>
        ) : (
          <AnimatePresence mode="popLayout">
            {alerts.map((alert) => {
              const styles = getAlertStyles(alert.type);
              return (
                <motion.div 
                  key={alert.id} 
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 100, scale: 0.9 }}
                  className={cn(
                    "group relative p-6 rounded-[32px] border transition-all duration-500",
                    styles.bg,
                    styles.border,
                    "hover:bg-zinc-900/60"
                  )}
                >
                  {/* Subtle Severity Line */}
                  <div className={cn("absolute left-0 top-1/2 -translate-y-1/2 w-1 h-12 rounded-r-full", styles.accent)} />
                  
                  <div className="flex gap-4 items-start">
                    <div className={cn("p-3 rounded-2xl shrink-0 bg-zinc-900/50 border border-white/5", styles.text)}>
                      {styles.icon}
                    </div>
                    
                    <div className="flex-1 space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className={cn("text-lg font-black uppercase italic tracking-tight leading-none mb-1", styles.text)}>
                            {alert.title}
                          </h3>
                          <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
                            <Clock size={10} /> {alert.time}
                          </span>
                        </div>
                      </div>
                      
                      <p className="text-zinc-300 text-sm leading-relaxed font-medium">
                        {alert.message}
                      </p>

                      <div className="pt-4 flex flex-wrap gap-2">
                        {/* Interactive Buttons */}
                        <button 
                          onClick={() => alert.title.includes('Map') || alert.title.includes('Gate') ? navigate('/map') : addToast('Request acknowledged', 'info')}
                          className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                            "bg-white/5 text-white hover:bg-white/10 border border-white/10"
                          )}
                        >
                          {alert.title.includes('Map') || alert.title.includes('Gate') ? <Eye size={12} /> : <CheckCircle2 size={12} />}
                          {alert.title.includes('Map') || alert.title.includes('Gate') ? 'View on Map' : 'Acknowledge'}
                        </button>

                        <button 
                          onClick={() => dismissAlert(alert.id)}
                          className="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all bg-zinc-950 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 border border-white/5"
                        >
                          <Trash2 size={12} /> Dismiss
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Shimmer Effect for higher severity */}
                  {alert.type === 'error' && (
                    <div className="absolute inset-0 pointer-events-none rounded-[32px] overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-500/5 to-transparent animate-[shimmer_3s_infinite]" />
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Stats Summary Footer */}
      <footer className="mt-12 pt-8 px-6 border-t border-white/5 grid grid-cols-2 gap-4">
        <div className="p-4 bg-zinc-900/40 rounded-3xl border border-white/5">
          <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest block mb-2">Total Alerts</span>
          <span className="text-2xl font-black text-white italic">{alerts.length}</span>
        </div>
        <div className="p-4 bg-zinc-900/40 rounded-3xl border border-white/5">
          <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest block mb-2">System Status</span>
          <span className="text-sm font-black text-emerald-500 uppercase tracking-widest flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Operational
          </span>
        </div>
      </footer>
      </div>
    </div>
  );
}
