import { useNotificationStore } from '../store/notificationStore';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../utils/cn';

export function ToastContainer() {
  const { toasts, removeToast } = useNotificationStore();

  return (
    <div className="fixed top-20 right-4 z-50 flex flex-col gap-2 w-full max-w-xs md:max-w-sm pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 20, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className={cn(
              "flex items-center justify-between p-4 rounded-2xl shadow-2xl border text-[11px] font-black uppercase tracking-wider backdrop-blur-md pointer-events-auto",
              toast.type === 'info' && "bg-blue-900 border-blue-700 text-blue-100",
              toast.type === 'success' && "bg-green-900 border-green-700 text-green-100",
              toast.type === 'warning' && "bg-yellow-900 border-yellow-700 text-yellow-100",
              toast.type === 'error' && "bg-red-900 border-red-700 text-red-100"
            )}
            role="alert"
          >
            <span>{toast.message}</span>
            <button
              onClick={() => removeToast(toast.id)}
              className="p-1 hover:bg-black/20 rounded-full transition-colors"
              aria-label="Close notification"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
