import { WaitTimeCard } from '../components/WaitTimeCard';
import { ArrowRight } from 'lucide-react';
import { useEffect } from 'react';
import { motion } from 'motion/react';

import { useNavigate } from 'react-router-dom';

import { GATES_LIVE_DATA, CONCESSIONS_LIVE_DATA } from '../constants/venueData';

export function GatesPage() {
  const navigate = useNavigate();
  const gates = GATES_LIVE_DATA;
  const concessions = CONCESSIONS_LIVE_DATA;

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
    <div className="flex flex-col gap-10 p-0 pb-48 min-h-screen bg-zinc-950 text-zinc-100 overflow-x-hidden w-full">
      <div className="w-full flex flex-col gap-10">
      <header className="pt-12 px-0 relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#00C853]/5 blur-[100px] rounded-full -mr-32 -mt-32" />
        
        <div className="flex justify-between items-end mb-8 relative z-10">
          <div>
            <motion.h1 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-4xl font-black text-white uppercase italic tracking-tighter"
            >
              Entry<span className="text-[#00C853]">Path</span>
            </motion.h1>
            <div className="flex items-center gap-2 mt-1">
              <div className="w-1.5 h-1.5 rounded-full bg-[#00C853] animate-pulse" />
              <p className="text-[10px] font-black text-zinc-200 uppercase tracking-[0.2em]">Flow Intelligence • MetLife</p>
            </div>
          </div>
          
          <button 
            onClick={() => navigate('/map')}
            className="flex items-center gap-2 px-5 py-2.5 bg-zinc-900 border border-white/20 rounded-2xl text-[10px] font-black uppercase tracking-widest text-[#00C853] hover:bg-zinc-800 transition-all hover:border-[#00C853]/50"
          >
            Live Map <ArrowRight size={14} />
          </button>
        </div>

        {/* Live Banner */}
        <motion.div 
          initial={{ opacity: 0, width: 0 }}
          animate={{ opacity: 1, width: '100%' }}
          className="bg-[#00C853]/10 border border-[#00C853]/20 rounded-2xl p-4 flex items-center justify-between overflow-hidden relative"
        >
          <div className="flex items-center gap-4 animate-[marquee_20s_linear_infinite] whitespace-nowrap min-w-full italic font-black text-[#00C853] text-[10px] uppercase tracking-widest">
            <span>• Gate A: Fastest Entry • Concessions Section 112: Heavy Demand • Weather: 22°C Clear • Restrooms Section 108: Minimal Wait • Event: Live In Progress •</span>
            <span>• Gate A: Fastest Entry • Concessions Section 112: Heavy Demand • Weather: 22°C Clear • Restrooms Section 108: Minimal Wait • Event: Live In Progress •</span>
          </div>
        </motion.div>
      </header>

      <motion.section 
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-6 px-0"
      >
        <div className="flex items-center gap-4 px-6 md:px-12 text-zinc-300">
          <h2 className="text-[11px] font-bold text-zinc-300 uppercase tracking-[0.3em] whitespace-nowrap">Gate Access</h2>
          <div className="h-[1px] w-full bg-zinc-800" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          {gates.map(gate => (
            <motion.div key={gate.id} variants={item}>
              <WaitTimeCard name={gate.name} waitTime={gate.waitTime} />
            </motion.div>
          ))}
        </div>
      </motion.section>

      <motion.section 
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-6 px-0"
      >
        <div className="flex items-center gap-4 px-6 md:px-12 text-zinc-300">
          <h2 className="text-[11px] font-bold text-zinc-300 uppercase tracking-[0.3em] whitespace-nowrap">Venue Points</h2>
          <div className="h-[1px] w-full bg-zinc-800" />
        </div>
        
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-0">
          {concessions.map(c => (
            <motion.div key={c.id} variants={item}>
              <WaitTimeCard name={c.name} waitTime={c.waitTime} maxWaitTime={c.maxWaitTime} />
            </motion.div>
          ))}
        </div>
      </motion.section>

      <motion.section 
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-6 px-0"
      >
        <div className="flex items-center gap-4 px-6 md:px-12 text-zinc-300">
          <h2 className="text-[11px] font-bold text-zinc-300 uppercase tracking-[0.3em] whitespace-nowrap">Service Stations</h2>
          <div className="h-[1px] w-full bg-zinc-800" />
        </div>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-0">
          <motion.div variants={item}>
            <WaitTimeCard name="Men 110" waitTime={2} maxWaitTime={15} />
          </motion.div>
          <motion.div variants={item}>
            <WaitTimeCard name="Women 110" waitTime={8} maxWaitTime={15} />
          </motion.div>
        </div>
      </motion.section>
      </div>
    </div>
  );
}
