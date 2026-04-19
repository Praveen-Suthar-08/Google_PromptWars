import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { GoogleMap, useLoadScript, Polyline, Circle } from '@react-google-maps/api';
import { ShieldAlert } from 'lucide-react';

interface MapOverlayProps {
  heatmapData: { lat: number; lng: number; weight: number }[];
  center: { lat: number; lng: number };
  routing?: boolean;
  activeRoute?: { lat: number; lng: number }[];
  targetPos?: { lat: number; lng: number } | null;
  emergencyRouting?: boolean;
  activeStepIndex?: number;
  userLocation?: { lat: number; lng: number } | null;
  onNavigate?: (dest: string, gate: string) => void;
}

const libraries: ("visualization" | "places" | "drawing" | "geometry" | "routes" | "marker")[] = ["visualization", "marker"];

// Defined safe exits with their locations and current crowd weights
const SAFE_EXITS = [
  { id: 'Gate C', name: 'Gate C (Safe)', lat: 40.8118, lng: -74.0740, weight: 10 },
  { id: 'Gate D', name: 'Gate D (Safe)', lat: 40.8145, lng: -74.0760, weight: 15 },
  { id: 'Gate E', name: 'Gate E (Safe)', lat: 40.8155, lng: -74.0730, weight: 5 },
];

interface VenueMarkerProps {
  map: google.maps.Map | null;
  position: google.maps.LatLngLiteral;
  title: string;
  isEmergency?: boolean;
  details?: { weight: number, coords: string } | null;
  onNavigate?: (() => void) | null;
}

/**
 * Custom component to handle AdvancedMarkerElement with an interactive popup
 */
const VenueMarker: React.FC<VenueMarkerProps> = ({ 
  map, 
  position, 
  title, 
  isEmergency = false, 
  details = null,
  onNavigate = null
}) => {
  useEffect(() => {
    if (!map || !position || !window.google?.maps?.marker?.AdvancedMarkerElement || !window.google?.maps?.InfoWindow) return;

    try {
      const container = document.createElement('div');
      container.className = 'relative flex flex-col items-center group cursor-pointer';

      // Pulse Ring
      const pulse = document.createElement('div');
      pulse.className = `absolute inset-0 m-auto w-8 h-8 rounded-full border-2 ${
        isEmergency ? 'border-red-500 animate-alert-pulse' : 'border-[#00C853] animate-tactical-pulse'
      }`;
      container.appendChild(pulse);

      // Marker Hub
      const hub = document.createElement('div');
      hub.className = `relative z-10 px-3 py-1.5 rounded-xl border-2 flex items-center gap-2 shadow-2xl transition-all duration-300 group-hover:scale-110 ${
        isEmergency 
          ? 'bg-red-600 border-white text-white' 
          : 'bg-zinc-950 border-[#00C853] text-[#00C853]'
      }`;
      
      const node = document.createElement('div');
      node.className = `w-1.5 h-1.5 rounded-full ${isEmergency ? 'bg-white animate-pulse' : 'bg-[#00C853]'}`;
      hub.appendChild(node);

      const text = document.createElement('span');
      text.className = 'text-[10px] font-black uppercase tracking-widest italic';
      text.textContent = title;
      hub.appendChild(text);

      container.appendChild(hub);

      // Marker Pointer
      const pointer = document.createElement('div');
      pointer.className = `w-0.5 h-3 mt-[-2px] relative z-0 ${isEmergency ? 'bg-white' : 'bg-[#00C853]'}`;
      container.appendChild(pointer);

      const marker = new window.google.maps.marker.AdvancedMarkerElement({
        map,
        position,
        title,
        content: container
      });

      const infoWindow = new google.maps.InfoWindow({
        headerDisabled: true,
      });

      const handleClick = () => {
        const content = document.createElement('div');
        content.className = 'p-5 bg-zinc-950 text-white rounded-3xl border border-white/20 min-w-[220px] font-sans shadow-2xl';
        
        const header = document.createElement('div');
        header.className = 'flex items-center gap-3 mb-4';
        
        const iconContainer = document.createElement('div');
        iconContainer.className = `p-2 rounded-xl border ${isEmergency ? 'bg-red-500/20 border-red-500/50 text-red-500' : 'bg-[#00C853]/20 border-[#00C853]/50 text-[#00C853]'}`;
        iconContainer.innerHTML = isEmergency ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>' : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>';
        
        header.appendChild(iconContainer);

        const titleStack = document.createElement('div');
        const titleEl = document.createElement('h4');
        titleEl.className = 'text-xs font-black uppercase tracking-tighter italic';
        titleEl.textContent = title;
        const subTitle = document.createElement('div');
        subTitle.className = 'text-[7px] font-bold text-zinc-500 uppercase tracking-widest';
        subTitle.textContent = isEmergency ? 'Tactical Alert' : 'Logistics Node';
        titleStack.appendChild(titleEl);
        titleStack.appendChild(subTitle);
        header.appendChild(titleStack);

        content.appendChild(header);

        if (details) {
          const stats = document.createElement('div');
          stats.className = 'grid grid-cols-2 gap-3 mb-6';
          
          const statItem = (label: string, value: string, color: string) => {
            const wrap = document.createElement('div');
            wrap.className = 'space-y-1';
            const l = document.createElement('div');
            l.className = 'text-[7px] font-bold text-zinc-500 uppercase tracking-widest';
            l.textContent = label;
            const v = document.createElement('div');
            v.className = `text-sm font-black italic tracking-tighter ${color}`;
            v.textContent = value;
            wrap.appendChild(l);
            wrap.appendChild(v);
            return wrap;
          };
          
          stats.appendChild(statItem('DENSITY', `${Math.round(details.weight)}%`, details.weight > 70 ? 'text-red-500' : 'text-[#00C853]'));
          stats.appendChild(statItem('SIGNAL', 'STABLE', 'text-zinc-500'));
          
          content.appendChild(stats);
        }

        if (onNavigate) {
          const btn = document.createElement('button');
          btn.className = 'w-full py-3 bg-[#00C853] text-zinc-950 text-[9px] font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-[#00ff6a] transition-all hover:scale-[1.02] active:scale-[0.98]';
          btn.textContent = 'PROCEED TO HUB';
          btn.onclick = (e) => {
            e.stopPropagation();
            onNavigate();
            infoWindow.close();
          };
          content.appendChild(btn);
        }

        infoWindow.setContent(content);
        infoWindow.open(map, marker);
      };

      marker.addEventListener('gmp-click', handleClick);

      return () => {
        infoWindow.close();
        marker.removeEventListener('gmp-click', handleClick);
        marker.map = null;
      };
    } catch (e) {
      console.warn("AdvancedMarkerElement or InfoWindow failed to initialize.", e);
    }
  }, [map, position, title, isEmergency, details, onNavigate]);

  return null;
}

export function MapOverlay({ 
  heatmapData, 
  center, 
  routing = false, 
  activeRoute = [], 
  targetPos = null, 
  emergencyRouting = false, 
  activeStepIndex = 0,
  userLocation,
  onNavigate
}: MapOverlayProps) {
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
    libraries,
  });

  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [blinkVisible, setBlinkVisible] = useState(true);
  const [visiblePoints, setVisiblePoints] = useState(heatmapData);

  const updateVisiblePoints = useCallback(() => {
    if (!map) return;
    const bounds = map.getBounds();
    if (!bounds) {
      setVisiblePoints(heatmapData);
      return;
    }

    const filtered = heatmapData.filter(point => 
      bounds.contains({ lat: point.lat, lng: point.lng })
    );
    setVisiblePoints(filtered);
  }, [map, heatmapData]);

  const onMapLoad = useCallback((mapInstance: google.maps.Map) => {
    setMap(mapInstance);
  }, []);

  useEffect(() => {
    if (map) {
      updateVisiblePoints();
    }
  }, [map, heatmapData, updateVisiblePoints]);

  useEffect(() => {
    if (emergencyRouting) {
      const interval = setInterval(() => {
        setBlinkVisible(v => !v);
      }, 500);
      
      const timeout = setTimeout(() => {
        clearInterval(interval);
        setBlinkVisible(true);
      }, 10000); // Blink for 10 seconds

      return () => {
        clearInterval(interval);
        clearTimeout(timeout);
      };
    } else {
      setBlinkVisible(true);
    }
  }, [emergencyRouting]);

  useEffect(() => {
    if (map && center) {
      map.panTo(center);
    }
  }, [map, center]);

  const mapContainerStyle = {
    width: '100%',
    height: '100%',
  };

  // Advanced: Calculate nearest safe exit based on user location
  const nearestSafeExit = useMemo(() => {
    if (!userLocation) return SAFE_EXITS[0];
    
    return SAFE_EXITS.reduce((prev, curr) => {
      const distPrev = Math.sqrt(Math.pow(prev.lat - userLocation.lat, 2) + Math.pow(prev.lng - userLocation.lng, 2));
      const distCurr = Math.sqrt(Math.pow(curr.lat - userLocation.lat, 2) + Math.pow(curr.lng - userLocation.lng, 2));
      
      // Consider both distance and crowd weight (lower weight is better)
      const scorePrev = distPrev * (1 + prev.weight / 100);
      const scoreCurr = distCurr * (1 + curr.weight / 100);
      
      return scoreCurr < scorePrev ? curr : prev;
    });
  }, [userLocation]);

  const emergencyRoute = useMemo(() => {
    if (activeRoute && activeRoute.length > 0) return activeRoute;
    if (!userLocation) return [];
    
    // Generate a simple path to the nearest safe exit
    return [
      userLocation,
      { lat: (userLocation.lat + nearestSafeExit.lat) / 2, lng: userLocation.lng },
      { lat: nearestSafeExit.lat, lng: (userLocation.lng + nearestSafeExit.lng) / 2 },
      nearestSafeExit
    ];
  }, [userLocation, nearestSafeExit, activeRoute]);

  if (loadError) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-zinc-950 p-8 text-center border border-dashed border-red-500/20 rounded-3xl m-4">
        <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-6">
          <ShieldAlert className="text-red-500" size={32} />
        </div>
        <h3 className="text-xl font-black text-white uppercase italic tracking-tighter mb-2">Tactical Map Link Failed</h3>
        <p className="text-zinc-500 text-[10px] uppercase font-black tracking-widest max-w-xs mb-8">
          The Intelligence Grid could not be established. This is usually due to an unconfigured or restricted Google Maps API key.
        </p>
        
        <div className="bg-red-950/20 border border-red-500/30 p-4 rounded-2xl text-left w-full max-w-sm space-y-3 mb-8">
          <h4 className="text-[10px] font-black text-red-500 uppercase tracking-widest leading-none">Intelligence Protocol Required:</h4>
          <ul className="text-[9px] text-zinc-400 space-y-2 list-disc pl-4 font-black uppercase tracking-widest">
            <li>OPEN <span className="text-white">GOOGLE CLOUD CONSOLE</span></li>
            <li>ENABLE <span className="text-white">"MAPS JAVASCRIPT API"</span></li>
            <li>CHECK <span className="text-white">"MAPS DATA"</span> API & SERVICES</li>
            <li>VERIFY <span className="text-white">.ENV</span> CONFIGURATION</li>
          </ul>
        </div>

        <button 
          onClick={() => window.location.reload()}
          className="px-6 py-3 bg-zinc-900 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] text-white hover:bg-zinc-800 transition-all"
        >
          Retry Search Signal
        </button>
      </div>
    );
  }
  if (!isLoaded) return <div className="p-4 text-zinc-400 animate-pulse">Loading map...</div>;

  return (
    <GoogleMap
      mapContainerStyle={mapContainerStyle}
      center={center}
      zoom={17}
      onLoad={onMapLoad}
      onBoundsChanged={updateVisiblePoints}
      options={{
        mapId: 'DEMO_MAP_ID', // Required for AdvancedMarkerElement
        disableDefaultUI: true,
      }}
    >
      {visiblePoints.map((point, index) => {
        // Calculate color based on weight (0-100)
        const isHeavy = point.weight > 70;
        const isCritical = point.weight > 85;
        const isModerate = point.weight > 40 && point.weight <= 70;
        const color = isCritical ? '#7f1d1d' : isHeavy ? '#ef4444' : isModerate ? '#eab308' : '#06b6d4';
        const glowColor = isCritical ? 'rgba(127, 29, 29, 0.6)' : isHeavy ? 'rgba(239, 68, 68, 0.6)' : isModerate ? 'rgba(234, 179, 8, 0.6)' : 'rgba(6, 182, 212, 0.6)';
        
        return (
          <React.Fragment key={index}>
            <Circle
              center={{ lat: point.lat, lng: point.lng }}
              radius={isCritical ? 35 : isHeavy ? 30 : isModerate ? 25 : 20}
              options={{
                fillColor: color,
                fillOpacity: isCritical ? 0.8 : 0.6,
                strokeColor: color,
                strokeOpacity: 0.8,
                strokeWeight: 2,
              }}
            />
            {/* Glow effect circle */}
            <Circle
              center={{ lat: point.lat, lng: point.lng }}
              radius={isCritical ? 50 : isHeavy ? 45 : isModerate ? 40 : 35}
              options={{
                fillColor: glowColor,
                fillOpacity: 0.15,
                strokeWeight: 0,
                clickable: false
              }}
            />
            {(isCritical || isHeavy) && (
              <VenueMarker 
                map={map}
                position={{ lat: point.lat, lng: point.lng }}
                title={isCritical ? "CRITICAL" : "HEAVY"}
                isEmergency={isCritical}
                details={{ weight: point.weight, coords: `${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}` }}
              />
            )}
          </React.Fragment>
        );
      })}

      {SAFE_EXITS.map(gate => (
        <VenueMarker
          key={gate.id}
          map={map}
          position={{ lat: gate.lat, lng: gate.lng }}
          title={gate.name.split(' ')[0]}
          onNavigate={() => onNavigate?.(gate.id, 'Safe Exit Path')}
        />
      ))}

      {routing && !emergencyRouting && activeRoute.length > 0 && (
        <>
          <Polyline
            path={activeRoute}
            options={{
              strokeColor: '#00C853',
              strokeOpacity: 0.8,
              strokeWeight: 6,
              icons: [{
                icon: { path: window.google.maps.SymbolPath.FORWARD_CLOSED_ARROW },
                offset: '100%',
                repeat: '100px'
              }]
            }}
          />
          {activeRoute.map((point, idx) => {
            const isActive = idx === activeStepIndex;
            return (
              <Circle 
                key={`step-${idx}`}
                center={point}
                radius={isActive ? 12 : 5}
                options={{
                  fillColor: isActive ? '#00C853' : 'white',
                  fillOpacity: isActive ? 1.0 : 0.4,
                  strokeColor: '#ffffff',
                  strokeOpacity: isActive ? 1.0 : 0.2,
                  strokeWeight: isActive ? 2 : 1,
                  zIndex: isActive ? 200 : 150
                }}
              />
            );
          })}
          {targetPos && (
            <VenueMarker 
              map={map}
              position={targetPos}
              title="LOCATION"
            />
          )}
        </>
      )}

      {emergencyRouting && (
        <>
          <Polyline
            path={emergencyRoute}
            options={{
              strokeColor: '#ef4444',
              strokeOpacity: 1.0,
              strokeWeight: 6,
              zIndex: 50,
              icons: [{
                icon: { path: window.google.maps.SymbolPath.FORWARD_CLOSED_ARROW },
                offset: '100%',
                repeat: '50px'
              }]
            }}
          />
          {emergencyRoute.map((point, idx) => {
            const isActive = idx === activeStepIndex;
            return (
              <Circle 
                key={`emergency-step-${idx}`}
                center={point}
                radius={isActive ? 15 : 6}
                options={{
                  fillColor: isActive ? '#ef4444' : '#ffffff',
                  fillOpacity: isActive ? 1.0 : 0.4,
                  strokeColor: '#ffffff',
                  strokeOpacity: isActive ? 1.0 : 0.2,
                  strokeWeight: isActive ? 2 : 1,
                  zIndex: isActive ? 200 : 150
                }}
              />
            );
          })}
          {<VenueMarker map={map} position={targetPos || nearestSafeExit} title="EXIT" isEmergency />}
        </>
      )}

      {userLocation && (
        <VenueMarker 
          map={map}
          position={userLocation}
          title="YOU"
          details={null} // Don't show coords for user
        />
      )}
      {userLocation && (
        <Circle
          center={userLocation}
          radius={20}
          options={{
            fillColor: emergencyRouting ? '#ef4444' : '#00C853',
            fillOpacity: 0.1,
            strokeWeight: 0,
            clickable: false,
            zIndex: 90
          }}
        />
      )}
    </GoogleMap>
  );
}
