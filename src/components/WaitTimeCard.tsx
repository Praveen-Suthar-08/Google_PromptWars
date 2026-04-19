import { motion } from 'motion/react';
import { Clock } from 'lucide-react';
import { cn } from '../utils/cn';
import React from 'react';

interface WaitTimeCardProps {
  key?: React.Key;
  name: string;
  waitTime: number; // in minutes
  maxWaitTime?: number;
}

export function WaitTimeCard({ name, waitTime, maxWaitTime = 60 }: WaitTimeCardProps) {
  const percentage = Math.min(100, Math.max(0, (waitTime / maxWaitTime) * 100));
  
  let colorClass = 'bg-green-500';
  let textColorClass = 'text-green-500';
  if (percentage > 50) {
    colorClass = 'bg-yellow-500';
    textColorClass = 'text-yellow-500';
  }
  if (percentage > 80) {
    colorClass = 'bg-red-500';
    textColorClass = 'text-red-500';
  }

  const crowdLevel = waitTime >= 30 ? 'High' : waitTime >= 15 ? 'Moderate' : 'Low';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="bg-zinc-900/60 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-2xl relative overflow-hidden group hover:border-[#00C853]/30 transition-all duration-500"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#00C853] opacity-[0.03] blur-[40px] rounded-full -mr-10 -mt-10 group-hover:opacity-[0.08] transition-opacity" />
      
      <div className="flex justify-between items-start mb-4 relative z-10">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className={cn(
                "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
                crowdLevel === 'High' ? "bg-red-400" : 
                crowdLevel === 'Moderate' ? "bg-amber-400" : "bg-[#00C853]"
              )} />
              <span className={cn(
                "relative inline-flex rounded-full h-2 w-2",
                crowdLevel === 'High' ? "bg-red-500" : 
                crowdLevel === 'Moderate' ? "bg-amber-500" : "bg-[#00C853]"
              )} />
            </span>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-300">Live Status</span>
          </div>
          <h3 className="text-sm font-black text-white uppercase italic tracking-tight">{name}</h3>
        </div>
        
        <div className="text-right">
          <div className={cn("text-xl font-black tracking-tighter flex items-center justify-end gap-1.5", textColorClass)}>
            {waitTime}
            <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-200">Min</span>
          </div>
          <div className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Wait Time</div>
        </div>
      </div>
      
      <div className="relative h-1.5 w-full bg-white/10 rounded-full overflow-hidden mb-2">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1.5, ease: "circOut" }}
          className={cn("h-full rounded-full relative", colorClass)}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-[shimmer_2s_infinite] -skew-x-12" />
        </motion.div>
      </div>

      <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-[0.15em] text-zinc-300">
        <span>Capacity</span>
        <span className={textColorClass}>{crowdLevel} Density</span>
      </div>
    </motion.div>
  );
}
