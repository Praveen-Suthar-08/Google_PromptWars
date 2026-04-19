import { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { Users, ShieldAlert, Cloud, Clock, ArrowRight, Zap } from 'lucide-react';
import { useDocument } from '../hooks/useDocument';
import { useFirestore } from '../hooks/useFirestore';
import { WaitTimeCard } from '../components/WaitTimeCard';
import { useGeolocation } from '../hooks/useGeolocation';
import { useNavigate } from 'react-router-dom';
import { cn } from '../utils/cn';

import { GATES_LIVE_DATA, CONCESSIONS_LIVE_DATA } from '../constants/venueData';

interface GateData {
  id: string;
  name: string;
  waitTime: number;
  type: string;
}

export function TacticalOverview() {
  const navigate = useNavigate();
  const { data: globalStats } = useDocument<{ attendees: number }>('stats/live');
  const { data: firestoreGates } = useFirestore<GateData>('waitTimes');
  const [attendeeCount, setAttendeeCount] = useState<number>(62450);
  const [weather, setWeather] = useState<{ temp: number; condition: string } | null>(null);
  const { coordinates: userLocation } = useGeolocation();

  const bestGate = useMemo(() => {
    const activeGates = firestoreGates.length > 0 
      ? firestoreGates.filter(g => g.type === 'gate')
      : GATES_LIVE_DATA;
    
    if (activeGates.length === 0) return null;
    
    return activeGates.reduce((prev, curr) => 
      curr.waitTime < prev.waitTime ? curr : prev
    );
  }, [firestoreGates]);

  useEffect(() => {
    const VERSION = 'TACTICAL_0.1.3_FINAL';
    if(localStorage.getItem('vf_build_id') !== VERSION) {
      localStorage.clear();
      localStorage.setItem('vf_build_id', VERSION);
    }
    setWeather({ temp: 19, condition: 'Clear Sky' });
  }, []);

  useEffect(() => {
    if (globalStats?.attendees) {
      setAttendeeCount(globalStats.attendees);
    }
  }, [globalStats]);

  const bentoItem = "bg-zinc-900/10 backdrop-blur-md border border-white/5 rounded-3xl p-6 hover:border-[#00C853]/40 transition-all duration-300 group relative overflow-hidden";

  return (
    <div className="flex flex-col min-h-screen bg-[#030303] text-white selection:bg-[#00C853]/30 grid-pattern overflow-x-hidden">
      {/* Dynamic Intelligence Marquee - Full Width */}
      <div className="w-full bg-[#00C853]/10 border-b border-[#00C853]/20 py-3 relative overflow-hidden">
        <div className="flex items-center gap-8 animate-[marquee_25s_linear_infinite] whitespace-nowrap min-w-full italic font-black text-[#00C853] text-[9px] uppercase tracking-[0.2em]">
          <span>• Tactical Command v0.1.3 Stable • MetLife Stadium Perimeter Secured • Gate A Entry: {GATES_LIVE_DATA[0].waitTime}m • Concession Section 112: Heavy Demand ({CONCESSIONS_LIVE_DATA[0].waitTime}m) • Weather: 19°C Clear • Restrooms Section 108: Minimal Wait • Signal Strength: 100% Operational •</span>
          <span>• Tactical Command v0.1.3 Stable • MetLife Stadium Perimeter Secured • Gate A Entry: {GATES_LIVE_DATA[0].waitTime}m • Concession Section 112: Heavy Demand ({CONCESSIONS_LIVE_DATA[0].waitTime}m) • Weather: 19°C Clear • Restrooms Section 108: Minimal Wait • Signal Strength: 100% Operational •</span>
        </div>
      </div>

      <main className="flex-1 w-full flex flex-col gap-6 p-0">
        <header className="pt-8 px-6 pb-6 lg:px-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-[8px] font-bold text-zinc-300 uppercase tracking-[0.6em]">Node: MET01-METLIFE</span>
              <div className="h-px w-8 bg-zinc-700" />
            </div>
            <h1 className="text-6xl lg:text-8xl font-black italic tracking-tighter uppercase leading-[0.8] font-display">
              VenueFlow <span className="text-[#00C853]">Tactical</span>
            </h1>
          </div>
          
          <div className="flex flex-col items-end text-right gap-2">
             <div className="flex items-center gap-2 bg-white/10 border border-white/20 px-4 py-2 rounded-full">
               <div className="w-1 h-1 rounded-full bg-[#00C853] animate-pulse" />
               <span className="text-[8px] font-black uppercase tracking-widest italic text-white">Intelligent Feed</span>
             </div>
             <p className="text-zinc-400 text-[8px] font-bold uppercase tracking-widest italic font-serif">
               Global Signal Sync: 190426-1537
             </p>
          </div>
        </header>

        {/* Suggestion Engine - Bento Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-0 border-y border-white/5 bg-white/[0.02]">
          <div className="lg:col-span-4 p-8 lg:p-12 border-b lg:border-b-0 lg:border-r border-white/5 flex flex-col justify-center">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                 <Zap className="text-[#00C853]" size={20} />
                 <h3 className="text-[9px] font-bold text-zinc-300 uppercase tracking-[0.4em] font-serif italic">Entry Suggestion</h3>
              </div>
              <div className="space-y-1">
                <div className="text-4xl font-black italic tracking-tighter font-display uppercase">Use {bestGate?.name}</div>
                <p className="text-[10px] font-bold text-[#00C853] uppercase tracking-widest">Optimized Route • {bestGate?.waitTime}m Wait</p>
              </div>
              <p className="text-zinc-400 text-[9px] leading-relaxed max-w-xs font-semibold uppercase tracking-[0.05em]">
                System analysis suggests {bestGate?.name} for the most efficient stadium penetration. Avoid Gate D due to local congestion.
              </p>
            </div>
          </div>

          <div className="lg:col-span-8 p-0 grid grid-cols-1 md:grid-cols-2">
             {/* Occupation Matrix */}
             <div className="p-8 lg:p-12 border-b md:border-b-0 md:border-r border-white/5 flex flex-col justify-between min-h-[300px]">
                <div className="space-y-2">
                  <h3 className="text-[9px] font-bold text-zinc-300 uppercase tracking-[0.4em] font-serif italic">Perimeter Load</h3>
                  <div className="text-7xl font-black tracking-tighter leading-none italic font-display">
                    {attendeeCount.toLocaleString()}
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between text-[8px] font-black uppercase tracking-widest text-zinc-300">
                    <span>Saturation Index</span>
                    <span className="text-[#00C853]">82.4% Optimal</span>
                  </div>
                  <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                    <motion.div 
                       initial={{ width: 0 }}
                       animate={{ width: '82.4%' }}
                       className="h-full bg-[#00C853]"
                    />
                  </div>
                </div>
             </div>

             {/* Environmental */}
             <div className="p-8 lg:p-12 flex flex-col justify-between min-h-[300px]">
                <div className="flex justify-between items-start">
                   <h3 className="text-[9px] font-bold text-zinc-300 uppercase tracking-[0.4em] font-serif italic">Atmosphere</h3>
                   <Cloud className="text-zinc-400" size={16} />
                </div>
                <div className="space-y-2">
                   <div className="text-6xl font-black italic tracking-tighter font-display">{weather?.temp}°C</div>
                   <p className="text-[8px] font-bold text-zinc-400 uppercase tracking-widest italic">{weather?.condition} • Clear Signal</p>
                </div>
             </div>
          </div>
        </section>

        {/* Global Wait Intelligence Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0 border-b border-white/5 bg-white/[0.01]">
           {GATES_LIVE_DATA.slice(0, 4).map((gate, idx) => (
             <div key={gate.id} className={cn(
               "p-8 lg:p-12 border-b md:border-b-0 border-white/5 group hover:bg-[#00C853]/5 transition-all duration-500 relative",
               idx < 3 && "md:border-r border-white/5"
             )}>
                <div className="absolute inset-0 bg-gradient-to-br from-[#00C853]/0 via-transparent to-[#00C853]/0 group-hover:from-[#00C853]/5 transition-all duration-700" />
                
                <div className="flex justify-between items-start mb-6 relative z-10">
                  <div className="text-[8px] font-bold text-zinc-300 uppercase tracking-widest italic">{gate.name} Intelligence</div>
                  <div className={cn(
                    "w-1.5 h-1.5 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.5)]",
                    gate.waitTime > 30 ? "bg-red-500 shadow-red-500/50" : gate.waitTime > 15 ? "bg-amber-500 shadow-amber-500/50" : "bg-[#00C853] shadow-[#00C853]/50"
                  )} />
                </div>
                <div className="text-4xl lg:text-5xl font-black italic tracking-tighter font-display flex items-baseline gap-2 relative z-10 text-white group-hover:text-[#00C853] transition-colors">
                   {gate.waitTime}
                   <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Min</span>
                </div>
                <div className="mt-4 text-[7px] font-black uppercase tracking-[0.3em] text-zinc-400 italic relative z-10 group-hover:text-zinc-200 transition-colors">Static Latency Projection</div>
             </div>
           ))}
        </section>

        {/* Tactical Navigation Links */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-0 border-b border-white/5">
           <button 
             onClick={() => navigate('/map')}
             className="lg:col-span-6 p-8 lg:p-12 border-b lg:border-b-0 lg:border-r border-white/5 group hover:bg-[#00C853]/5 transition-all duration-500 text-left relative overflow-hidden"
           >
              <div className="absolute inset-0 bg-white/[0.01] group-hover:bg-transparent" />
              <div className="flex justify-between items-center mb-8 relative z-10">
                 <ShieldAlert size={20} className="text-[#00C853]" />
                 <ArrowRight size={16} className="text-white/20 group-hover:translate-x-2 group-hover:text-[#00C853] transition-all" />
              </div>
              <div className="text-2xl font-black uppercase italic tracking-tighter font-display relative z-10 group-hover:text-white transition-colors">Tactical Heatmap</div>
              <div className="text-[8px] font-bold text-zinc-400 uppercase tracking-widest mt-1 italic relative z-10 group-hover:text-zinc-200 transition-colors">Real-time Perimeter Visualization</div>
           </button>

           <button 
             onClick={() => navigate('/gates')}
             className="lg:col-span-6 p-8 lg:p-12 group hover:bg-[#00C853]/5 transition-all duration-500 text-left relative overflow-hidden"
           >
              <div className="absolute inset-0 bg-white/[0.01] group-hover:bg-transparent" />
              <div className="flex justify-between items-center mb-8 relative z-10">
                 <Clock size={20} className="text-[#00C853]" />
                 <ArrowRight size={16} className="text-white/20 group-hover:translate-x-2 group-hover:text-[#00C853] transition-all" />
              </div>
              <div className="text-2xl font-black uppercase italic tracking-tighter font-display relative z-10 group-hover:text-white transition-colors">Flow Intelligence</div>
              <div className="text-[8px] font-bold text-zinc-400 uppercase tracking-widest mt-1 italic relative z-10 group-hover:text-zinc-200 transition-colors">Entry Point Optimization Terminal</div>
           </button>
        </section>

        <footer className="px-8 lg:px-12 py-12 flex flex-col md:flex-row justify-between items-center gap-8 border-t-0 opacity-60">
           <div className="text-[7px] font-bold uppercase tracking-[0.5em] text-zinc-300 italic font-serif">
             VenueFlow Core Control Node • Matrix Signal Verified
           </div>
           <div className="text-[7px] font-bold uppercase tracking-[0.3em] text-[#00C853]">
             INSTANCE: METLIFE_01_2026
           </div>
        </footer>
      </main>
    </div>
  );
}
