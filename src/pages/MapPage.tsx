import { useState, useEffect, useMemo, useRef } from 'react';
import { MapOverlay } from '../components/MapOverlay';
import { Navigation, Crosshair, X, AlertTriangle, Footprints, CornerUpRight, RotateCcw, MapPin, Store, Bath, LogOut, Search } from 'lucide-react';
import { useNotificationStore } from '../store/notificationStore';
import { useGeolocation } from '../hooks/useGeolocation';
import { useAlertsStore } from '../store/alertsStore';
import { useFirestore } from '../hooks/useFirestore';
import { cn } from '../utils/cn';
import { motion } from 'motion/react';

interface HeatmapPoint {
  lat: number;
  lng: number;
  weight: number;
}

// Fallback heatmap data for the stadium
const DEFAULT_HEATMAP_DATA: HeatmapPoint[] = [
  { lat: 40.8136, lng: -74.0745, weight: 100 }, // Gate A (Critical)
  { lat: 40.8130, lng: -74.0740, weight: 30 },  // Gate B (Light)
  { lat: 40.8125, lng: -74.0750, weight: 85 },  // Concessions (Heavy)
  { lat: 40.8135, lng: -74.0755, weight: 55 },  // Restrooms (Moderate)
  { lat: 40.8140, lng: -74.0735, weight: 20 },  // North Gate (Light)
  { lat: 40.8120, lng: -74.0760, weight: 75 },  // South Concessions (Heavy)
];

interface NavStep {
  icon: string;
  text: string;
}

interface DestinationData {
  steps: NavStep[];
  coords: { lat: number; lng: number }[];
  target: { lat: number; lng: number };
}

const DESTINATIONS: Record<string, DestinationData> = {
  'Gate A': {
    steps: [
      { icon: 'alert', text: 'EMERGENCY: Proceed to Gate A immediately' },
      { icon: 'exit', text: 'Follow the RED path for the fastest exit' },
      { icon: 'check', text: 'Gate A is currently the safest exit point' }
    ],
    coords: [
      { lat: 40.8136, lng: -74.0745 },
      { lat: 40.8138, lng: -74.0740 },
      { lat: 40.8140, lng: -74.0735 }
    ],
    target: { lat: 40.8140, lng: -74.0735 }
  },
  'Food Court': {
    steps: [
      { icon: 'walk', text: 'Head south towards Section 115' },
      { icon: 'food', text: 'Turn left at the Pizza Hut kiosk' },
      { icon: 'check', text: 'The Food Court is straight ahead' }
    ],
    coords: [
      { lat: 40.8130, lng: -74.0740 },
      { lat: 40.8125, lng: -74.0745 },
      { lat: 40.8120, lng: -74.0750 }
    ],
    target: { lat: 40.8120, lng: -74.0750 }
  },
  'Restrooms': {
    steps: [
      { icon: 'walk', text: 'Locate Section 108 exit' },
      { icon: 'restroom', text: 'Walk past the concourse merch stand' },
      { icon: 'check', text: 'Restrooms are located behind Section 108' }
    ],
    coords: [
      { lat: 40.8130, lng: -74.0740 },
      { lat: 40.8135, lng: -74.0745 },
      { lat: 40.8140, lng: -74.0750 }
    ],
    target: { lat: 40.8140, lng: -74.0750 }
  },
  'Section 112': {
    steps: [
      { icon: 'gate', text: 'Enter through Gate B' },
      { icon: 'walk', text: 'Walk straight for 50 meters towards the North Concourse' },
      { icon: 'turn', text: 'Turn left at the "Section 100-120" sign' },
      { icon: 'walk', text: 'Go up the ramp to Section 112' },
      { icon: 'check', text: 'Your seat is in Row F, Seat 4' }
    ],
    coords: [
      { lat: 40.8130, lng: -74.0740 },
      { lat: 40.8129, lng: -74.0741 },
      { lat: 40.8128, lng: -74.0743 },
      { lat: 40.8127, lng: -74.0745 },
      { lat: 40.8126, lng: -74.0747 },
      { lat: 40.81255, lng: -74.07485 },
      { lat: 40.8125, lng: -74.0750 }
    ],
    target: { lat: 40.8125, lng: -74.0750 }
  },
  'Section 105': {
    steps: [
      { icon: 'gate', text: 'Enter through Gate C' },
      { icon: 'walk', text: 'Turn right at the first concourse intersection' },
      { icon: 'walk', text: 'Section 105 is on your right' },
      { icon: 'check', text: 'Arrival at Section 105' }
    ],
    coords: [
      { lat: 40.8118, lng: -74.0740 },
      { lat: 40.8115, lng: -74.0735 },
      { lat: 40.8110, lng: -74.0730 }
    ],
    target: { lat: 40.8110, lng: -74.0730 }
  },
  'Section 120': {
    steps: [
      { icon: 'gate', text: 'Enter through Gate E' },
      { icon: 'walk', text: 'Take the elevator to level 2' },
      { icon: 'walk', text: 'Follow signs for "General Seating 120"' },
      { icon: 'check', text: 'Arrival at Section 120' }
    ],
    coords: [
      { lat: 40.8155, lng: -74.0730 },
      { lat: 40.8160, lng: -74.0735 },
      { lat: 40.8165, lng: -74.0740 }
    ],
    target: { lat: 40.8165, lng: -74.0740 }
  },
  'Gate C': {
    steps: [
      { icon: 'walk', text: 'Head west towards Gate C' },
      { icon: 'exit', text: 'Follow standard exit signs' },
      { icon: 'check', text: 'You have reached Gate C' }
    ],
    coords: [
      { lat: 40.8130, lng: -74.0740 },
      { lat: 40.8124, lng: -74.0740 },
      { lat: 40.8118, lng: -74.0740 }
    ],
    target: { lat: 40.8118, lng: -74.0740 }
  },
  'Gate D': {
    steps: [
      { icon: 'walk', text: 'Head north towards Gate D' },
      { icon: 'exit', text: 'Cross the concourse bridge' },
      { icon: 'check', text: 'You have reached Gate D' }
    ],
    coords: [
      { lat: 40.8130, lng: -74.0740 },
      { lat: 40.8140, lng: -74.0750 },
      { lat: 40.8145, lng: -74.0760 }
    ],
    target: { lat: 40.8145, lng: -74.0760 }
  },
  'Gate E': {
    steps: [
      { icon: 'walk', text: 'Head north-east towards Gate E' },
      { icon: 'exit', text: 'Take the spiral ramp' },
      { icon: 'check', text: 'You have reached Gate E' }
    ],
    coords: [
      { lat: 40.8130, lng: -74.0740 },
      { lat: 40.8142, lng: -74.0735 },
      { lat: 40.8155, lng: -74.0730 }
    ],
    target: { lat: 40.8155, lng: -74.0730 }
  }
};

export function MapPage() {
  const [stadiumCenter, setStadiumCenter] = useState({ lat: 40.8136, lng: -74.0745 }); // MetLife Stadium approx
  const { data: crowdData, loading: crowdLoading } = useFirestore<HeatmapPoint>('crowdDensity');
  const [heatmapData, setHeatmapData] = useState<HeatmapPoint[]>(DEFAULT_HEATMAP_DATA);
  const [routing, setRouting] = useState(false);
  const [activeRoute, setActiveRoute] = useState<{ lat: number; lng: number }[]>([]);
  const [emergencyRouting, setEmergencyRouting] = useState(false);
  const [navigationSteps, setNavigationSteps] = useState<NavStep[]>([]);
  const [destination, setDestination] = useState<string | null>(null);
  const [targetPos, setTargetPos] = useState<{ lat: number; lng: number } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const stepsContainerRef = useRef<HTMLDivElement>(null);
  const { addToast } = useNotificationStore();

  const filteredDestinations = useMemo(() => {
    if (!searchTerm.trim()) return [];
    return Object.keys(DESTINATIONS).filter(key => 
      key.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm]);
  const { coordinates: userLocation } = useGeolocation();
  const { alerts } = useAlertsStore();
  const [hasInitialCentered, setHasInitialCentered] = useState(false);

  useEffect(() => {
    // Smooth scroll to active step
    if (stepsContainerRef.current) {
      const activeElement = stepsContainerRef.current.children[activeStepIndex] as HTMLElement;
      if (activeElement) {
        stepsContainerRef.current.scrollTo({
          top: activeElement.offsetTop - 20,
          behavior: 'smooth'
        });
      }
    }
  }, [activeStepIndex]);

  useEffect(() => {
    if (userLocation && !hasInitialCentered) {
      setStadiumCenter({ lat: userLocation.lat, lng: userLocation.lng });
      setHasInitialCentered(true);
    }
  }, [userLocation, hasInitialCentered]);

  useEffect(() => {
    // If we have live data from Firestore, use it. Otherwise, use fallback.
    if (crowdData && crowdData.length > 0) {
      setHeatmapData(crowdData);
    } else if (!crowdLoading) {
      // Simulate live data jitter for fallback data to make it feel "live" when DB is empty
      const interval = setInterval(() => {
        setHeatmapData(prev => prev.map(p => ({
          ...p,
          weight: Math.max(10, Math.min(100, p.weight + (Math.random() * 10 - 5)))
        })));
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [crowdData, crowdLoading]);

  useEffect(() => {
    // Check if there's an active emergency alert
    const hasEmergency = alerts.some(a => a.title.includes('SOS') || a.title.includes('EMERGENCY'));
    if (hasEmergency) {
      handleRouteTo('Gate A', 'Current Location');
    } else {
      setEmergencyRouting(false);
    }
  }, [alerts]);

  const handleFindSeat = () => {
    if (emergencyRouting) {
      addToast('Emergency routing active. Please follow the red path to the nearest safe exit.', 'warning');
      return;
    }
    const data = DESTINATIONS['Section 112'];
    setRouting(true);
    setDestination('Section 112');
    setNavigationSteps(data.steps);
    setActiveStepIndex(0);
    setActiveRoute(data.coords);
    setTargetPos(data.target);
    addToast('Routing to Section 112, Row F, Seat 4 via Gate B', 'success');
  };

  const handleRouteTo = (dest: string, gate: string) => {
    const data = DESTINATIONS[dest];
    if (!data) return;

    if (dest === 'Gate A') {
      setEmergencyRouting(true);
      setRouting(false);
      setDestination('Safe Exit (Gate A)');
      setNavigationSteps(data.steps);
      setActiveStepIndex(0);
      setActiveRoute(data.coords);
      setTargetPos(data.target);
      handleLocateMe();
      addToast('Emergency route to Gate A initiated', 'error');
      return;
    }

    setRouting(true);
    setDestination(dest);
    setNavigationSteps(data.steps);
    setActiveStepIndex(0);
    setActiveRoute(data.coords);
    setTargetPos(data.target);
    addToast(`Routing to ${dest} via ${gate}`, 'success');
  };

  const handleLocateMe = () => {
    if (userLocation) {
      // Create a new object to ensure state change triggers useEffect in MapOverlay
      setStadiumCenter({ lat: userLocation.lat, lng: userLocation.lng });
      addToast('Centered on your location', 'success');
    } else {
      addToast('Location not available yet', 'error');
    }
  };

  return (
    <div className="flex flex-col h-screen bg-zinc-950 w-full overflow-x-hidden">
      <header className="px-6 md:px-12 pt-12 pb-4 bg-zinc-900/90 backdrop-blur-md border-b border-zinc-800 z-30 shadow-md flex justify-center">
        <div className="w-full flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-black text-white uppercase italic tracking-tighter">Live Map</h1>
            <p className="text-[10px] font-bold text-[#00C853] uppercase tracking-widest">Global Intelligence Hub</p>
          </div>
        </div>

        <div className="relative group">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-zinc-200 group-focus-within:text-[#00C853] transition-colors">
            <Search size={16} />
          </div>
          <input 
            type="text"
            placeholder="Search food, restroom, or section..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
            className="w-full bg-zinc-950 border border-white/20 rounded-2xl py-4 pl-12 pr-10 text-xs text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#00C853] focus:ring-1 focus:ring-[#00C853]/30 transition-all shadow-xl"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="absolute inset-y-0 right-4 flex items-center text-zinc-300 hover:text-white"
            >
              <X size={14} />
            </button>
          )}

          {/* Search Dropdown */}
          {isSearchFocused && filteredDestinations.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute top-full left-0 right-0 mt-2 bg-zinc-950 border border-white/20 rounded-2xl shadow-2xl overflow-hidden z-40 max-h-60 overflow-y-auto"
            >
              {filteredDestinations.map(dest => (
                <button
                  key={dest}
                  onClick={() => {
                    handleRouteTo(dest, 'Guided Path');
                    setSearchTerm('');
                    setIsSearchFocused(false);
                  }}
                  className="w-full px-5 py-4 text-left text-xs font-bold text-zinc-300 hover:bg-zinc-800 hover:text-[#00C853] border-b border-white/5 last:border-0 flex items-center gap-3"
                >
                  {dest.includes('Food') ? <Store size={14} /> : 
                   dest.includes('Restroom') ? <Bath size={14} /> : 
                   <MapPin size={14} />}
                  {dest}
                </button>
              ))}
            </motion.div>
          )}
        </div>
        </div>
      </header>
      
      <div className="flex-1 relative overflow-hidden">
        <MapOverlay 
          heatmapData={heatmapData} 
          center={stadiumCenter} 
          routing={routing} 
          activeRoute={activeRoute}
          targetPos={targetPos}
          emergencyRouting={emergencyRouting}
          activeStepIndex={activeStepIndex}
          userLocation={userLocation} 
          onNavigate={handleRouteTo}
        />
        
        {/* Responsive Overlay Layer */}
        <div className="absolute inset-0 pointer-events-none z-20 px-6">
          <div className="w-full h-full relative pointer-events-none">
            {/* Floating action buttons */}
            <div className="absolute bottom-24 right-0 flex flex-col gap-3 pointer-events-auto">
          <button 
            onClick={handleLocateMe}
            className="bg-zinc-900 text-white p-4 rounded-full shadow-lg hover:bg-zinc-800 transition-colors border border-white/10"
            aria-label="Locate Me"
          >
            <Crosshair size={24} />
          </button>

          <button 
            onClick={handleFindSeat}
            className="bg-[#00C853] text-zinc-950 p-4 rounded-full shadow-lg font-bold flex items-center gap-2 hover:bg-[#00e65f] transition-colors"
            aria-label="Find my seat"
          >
            <Navigation size={24} aria-hidden="true" />
          </button>
        </div>

          {/* Navigation Guide */}
          {(routing || emergencyRouting) && navigationSteps.length > 0 && (
            <motion.div 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className={cn(
                "absolute top-40 outline-none left-0 w-72 backdrop-blur-md p-4 rounded-2xl border shadow-2xl z-20 pointer-events-auto",
                emergencyRouting 
                  ? "bg-red-950/90 border-red-500/50" 
                  : "bg-zinc-900/95 border-white/10"
              )}
            >
            <div className="flex justify-between items-center mb-3">
              <h3 className={cn(
                "text-[10px] font-black uppercase tracking-widest flex items-center gap-2",
                emergencyRouting ? "text-red-400" : "text-[#00C853]"
              )}>
                {emergencyRouting ? <AlertTriangle size={12} /> : <Navigation size={12} />}
                {emergencyRouting ? 'SOS' : 'GUIDE'}
              </h3>
              {!emergencyRouting && (
                  <button 
                    onClick={() => {
                      setRouting(false);
                      setNavigationSteps([]);
                      setDestination(null);
                    }}
                    className="text-zinc-300 hover:text-white transition-colors"
                  >
                    <X size={14} />
                  </button>
              )}
            </div>
            <div 
              ref={stepsContainerRef}
              className="space-y-4 max-h-48 overflow-y-auto pr-2 custom-scrollbar"
            >
              {navigationSteps.map((step, idx) => {
                const isActive = idx === activeStepIndex;
                return (
                  <motion.div 
                    key={idx} 
                    onMouseEnter={() => setActiveStepIndex(idx)}
                    className={cn(
                      "flex items-start gap-3 p-2 rounded-xl transition-all border",
                      isActive 
                        ? (emergencyRouting ? "bg-red-500/20 border-red-500/50" : "bg-[#00C853]/20 border-[#00C853]/50")
                        : "bg-transparent border-transparent"
                    )}
                  >
                    <div className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 shadow-sm transition-all animate-in fade-in zoom-in",
                      isActive 
                        ? (emergencyRouting ? "bg-red-500 text-white" : "bg-[#00C853] text-zinc-950")
                        : (emergencyRouting ? "bg-red-500/10 text-red-100" : "bg-zinc-800 text-zinc-300")
                    )}>
                      {step.icon === 'walk' && <Footprints size={12} />}
                      {step.icon === 'turn' && <CornerUpRight size={12} />}
                      {step.icon === 'gate' && <LogOut size={12} />}
                      {step.icon === 'exit' && <LogOut size={12} />}
                      {step.icon === 'alert' && <AlertTriangle size={12} />}
                      {step.icon === 'check' && <MapPin size={12} />}
                      {step.icon === 'food' && <Store size={12} />}
                      {step.icon === 'restroom' && <Bath size={12} />}
                      {!['walk', 'turn', 'gate', 'exit', 'alert', 'check', 'food', 'restroom'].includes(step.icon) && (
                        <span className="text-[10px] font-bold">{idx + 1}</span>
                      )}
                    </div>
                    <div>
                      <p className={cn(
                        "text-[11px] font-bold leading-tight transition-colors",
                        isActive 
                          ? (emergencyRouting ? "text-white" : "text-white") 
                          : (emergencyRouting ? "text-red-300/60" : "text-zinc-500")
                      )}>{step.text}</p>
                      {isActive && (
                        <motion.div 
                          layoutId="activeIndicator"
                          className={cn(
                            "h-[1px] w-full mt-1 rounded-full animate-in slide-in-from-left",
                            emergencyRouting ? "bg-red-500" : "bg-[#00C853]"
                          )}
                        />
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
            
            {/* Step Controls */}
            <div className="flex items-center justify-between mt-4 border-t border-white/5 pt-3">
              <button 
                onClick={() => setActiveStepIndex(prev => Math.max(0, prev - 1))}
                disabled={activeStepIndex === 0}
                className="text-[10px] font-bold uppercase tracking-tighter text-zinc-500 hover:text-white disabled:opacity-30 flex items-center gap-1"
              >
                <RotateCcw size={10} /> Previous
              </button>
              <div className="flex gap-1">
                {navigationSteps.map((_, i) => (
                  <div key={i} className={cn(
                    "w-1 h-1 rounded-full transition-all",
                    i === activeStepIndex 
                      ? (emergencyRouting ? "bg-red-500 w-3" : "bg-[#00C853] w-3") 
                      : "bg-zinc-800"
                  )} />
                ))}
              </div>
              <button 
                onClick={() => setActiveStepIndex(prev => Math.min(navigationSteps.length - 1, prev + 1))}
                disabled={activeStepIndex === navigationSteps.length - 1}
                className="text-[10px] font-bold uppercase tracking-tighter text-zinc-500 hover:text-white disabled:opacity-30"
              >
                Next Step
              </button>
            </div>
          </motion.div>
        )}

          {/* Quick Destinations */}
          <div className="absolute top-2 left-0 flex flex-col gap-2 z-10 pointer-events-auto">
          <button 
            onClick={() => handleRouteTo('Gate A', 'North Entrance')}
            className={cn(
              "backdrop-blur-md border px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all w-32",
              destination === 'Safe Exit (Gate A)' 
                ? "bg-red-600 border-red-400 text-white shadow-[0_0_15px_rgba(220,38,38,0.4)]" 
                : "bg-zinc-900/80 border-white/10 text-white hover:bg-zinc-800"
            )}
          >
            Gate A
          </button>
          <button 
            onClick={() => handleRouteTo('Food Court', 'Section 115')}
            className={cn(
              "backdrop-blur-md border px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all w-32",
              destination === 'Food Court'
                ? "bg-[#00C853] border-[#00e65f] text-zinc-950 shadow-[0_0_15px_rgba(0,200,83,0.4)]"
                : "bg-zinc-900/80 border-white/10 text-white hover:bg-zinc-800"
            )}
          >
            Food Court
          </button>
          <button 
            onClick={() => handleRouteTo('Restrooms', 'Section 108')}
            className={cn(
              "backdrop-blur-md border px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all w-32",
              destination === 'Restrooms'
                ? "bg-[#00C853] border-[#00e65f] text-zinc-950 shadow-[0_0_15px_rgba(0,200,83,0.4)]"
                : "bg-zinc-900/80 border-white/10 text-white hover:bg-zinc-800"
            )}
          >
            Restrooms
          </button>
        </div>

          {/* Legend */}
          <div className="absolute bottom-24 left-0 bg-zinc-900/95 backdrop-blur-md p-4 rounded-2xl border border-white/20 shadow-2xl pointer-events-none z-30 min-w-[200px]">
            <h3 className="text-[8px] font-black text-zinc-300 uppercase tracking-[0.3em] mb-3">Signal Matrix Key</h3>
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center gap-2 text-[10px] text-white font-bold">
                <div className="w-2 h-2 rounded-full bg-red-600 shadow-[0_0_8px_rgba(220,38,38,0.5)]" />
                <span className="uppercase tracking-widest">Critical Saturation</span>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-white font-bold">
                <div className="w-2 h-2 rounded-full bg-red-400" />
                <span className="uppercase tracking-widest">Heavy Congestion</span>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-white font-bold">
                <div className="w-2 h-2 rounded-full bg-amber-500" />
                <span className="uppercase tracking-widest">Moderate Flow</span>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-white font-bold">
                <div className="w-2 h-2 rounded-full bg-[#00C853]" />
                <span className="uppercase tracking-widest">Optimal Node Access</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  );
}
