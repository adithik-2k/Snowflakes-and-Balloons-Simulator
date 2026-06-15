import React, { useState, useEffect, useRef } from 'react';
import { Snowflake, Wind, Activity, Timer, Layers, RefreshCw, AlertCircle, Sparkles } from 'lucide-react';

interface Particle {
  id: string;
  type: 'snowflake' | 'balloon';
  left: number; // percentage
  size: number; // width/height in pixels
  duration: number; // animation duration in seconds
  color: string; // colors
  wobble: number; // CSS variable value for sway
  createdAt: number; // timestamp
}

export default function App() {
  const [activeEffect, setActiveEffect] = useState<'snowflakes' | 'balloons' | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<number>(0); // 5.0 to 0
  const [particles, setParticles] = useState<Particle[]>([]);
  
  // Custom interactive simulation configs
  const [swayIntensity, setSwayIntensity] = useState<'light' | 'standard' | 'gale'>('standard');
  const [simulationSpeed, setSimulationSpeed] = useState<'serene' | 'standard' | 'dynamic'>('standard');

  const spawnIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const cleanupIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Stop any active simulations and clear intervals
  const stopSimulation = () => {
    if (spawnIntervalRef.current) clearInterval(spawnIntervalRef.current);
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    spawnIntervalRef.current = null;
    countdownIntervalRef.current = null;
    setActiveEffect(null);
    setTimeRemaining(0);
  };

  const clearAllSimulation = () => {
    stopSimulation();
    setParticles([]);
  };

  // Trigger Snowflakes Simulation
  const handleSnowflakesClick = () => {
    // Immediate reset
    stopSimulation();
    setParticles([]);
    setActiveEffect('snowflakes');
    setTimeRemaining(5.0);

    // Get configs
    const wobbleRange = swayIntensity === 'light' ? 10 : swayIntensity === 'standard' ? 30 : 65;
    const baseDuration = simulationSpeed === 'serene' ? 7 : simulationSpeed === 'standard' ? 4.8 : 3;

    // Trigger immediate set of initial flakes so there is no delay at startup
    const createFlake = () => {
      const flakeSize = Math.floor(Math.random() * 12) + 16; // 16px to 28px (medium size)
      const leftPos = Math.random() * 94 + 3; // Keep within margins (3% to 97%)
      const id = `${Date.now()}-${Math.random()}`;
      
      // Premium iced/pearl/gold colors
      const flakeColors = [
        'text-white',
        'text-stone-100',
        'text-[#C5A059]/95', // Gorgeous warm star gold flake
        'text-amber-50/90',
        'text-[#C5A059]/70'
      ];
      const randomColor = flakeColors[Math.floor(Math.random() * flakeColors.length)];
      
      // Speed variation slight offset (duration +/- 0.6 seconds)
      const durationOffset = (Math.random() * 1.2) - 0.6;
      const finalDuration = Math.max(1.8, baseDuration + durationOffset);
      const randomWobble = (Math.random() * wobbleRange * 2) - wobbleRange;

      return {
        id,
        type: 'snowflake' as const,
        left: leftPos,
        size: flakeSize,
        duration: finalDuration,
        color: randomColor,
        wobble: randomWobble,
        createdAt: Date.now()
      };
    };

    // Spawn initial flock immediately
    const initialFlock = Array.from({ length: 6 }).map(() => createFlake());
    setParticles(initialFlock);

    // Track active spawn interval running for exactly 5 seconds
    const intervalTime = 130; // ms between flake spawns
    spawnIntervalRef.current = setInterval(() => {
      setParticles(prev => [...prev, createFlake()]);
    }, intervalTime);

    // Countdown clock and termination of emission after exactly 5 seconds
    const tickTime = 100; // ms
    countdownIntervalRef.current = setInterval(() => {
      setTimeRemaining(prev => {
        const nextTime = Math.round((prev - 0.1) * 10) / 10;
        if (nextTime <= 0) {
          // 5 seconds are up! Stop spawning.
          if (spawnIntervalRef.current) clearInterval(spawnIntervalRef.current);
          if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
          spawnIntervalRef.current = null;
          countdownIntervalRef.current = null;
          setActiveEffect(null);
          return 0;
        }
        return nextTime;
      });
    }, tickTime);
  };

  // Trigger Balloons Simulation
  const handleBalloonsClick = () => {
    // Immediate reset
    stopSimulation();
    setParticles([]);
    setActiveEffect('balloons');
    setTimeRemaining(5.0);

    // Get configs
    const wobbleRange = swayIntensity === 'light' ? 8 : swayIntensity === 'standard' ? 24 : 50;
    const baseDuration = simulationSpeed === 'serene' ? 8 : simulationSpeed === 'standard' ? 5.2 : 3.4;

    const createBalloon = () => {
      const balloonSize = Math.floor(Math.random() * 14) + 32; // 32px to 46px (medium size)
      const leftPos = Math.random() * 90 + 5; // Keep 5% away from edges for ropes
      const id = `${Date.now()}-${Math.random()}`;

      // Premium elegant colors (Sophisticated Dark jewel tone scheme)
      const balloonColors = [
        '#C5A059', // Metallic Luxury Gilded Gold
        '#8D1B1B', // Vintage Deep Crimson Burgundy
        '#0A4D34', // Imperial Dark Emerald Green
        '#123668', // Antique Midnight Sapphire Blue
        '#5B21B6', // Royal Amethyst Purple
        '#6B4F1B', // Warm Bronze Ochre
      ];
      const randomColor = balloonColors[Math.floor(Math.random() * balloonColors.length)];

      const durationOffset = (Math.random() * 1.5) - 0.75;
      const finalDuration = Math.max(2.2, baseDuration + durationOffset);
      const randomWobble = (Math.random() * wobbleRange * 2) - wobbleRange;

      return {
        id,
        type: 'balloon' as const,
        left: leftPos,
        size: balloonSize,
        duration: finalDuration,
        color: randomColor,
        wobble: randomWobble,
        createdAt: Date.now()
      };
    };

    // Spawn initial flock immediately
    const initialFlock = Array.from({ length: 4 }).map(() => createBalloon());
    setParticles(initialFlock);

    // Track active spawn interval running for exactly 5 seconds
    const intervalTime = 180; // ms between balloon spawns (slightly more sparse to avoid overlapping)
    spawnIntervalRef.current = setInterval(() => {
      setParticles(prev => [...prev, createBalloon()]);
    }, intervalTime);

    // Countdown clock and termination of emission after exactly 5 seconds
    const tickTime = 100; // ms
    countdownIntervalRef.current = setInterval(() => {
      setTimeRemaining(prev => {
        const nextTime = Math.round((prev - 0.1) * 10) / 10;
        if (nextTime <= 0) {
          // 5 seconds are up! Stop spawning.
          if (spawnIntervalRef.current) clearInterval(spawnIntervalRef.current);
          if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
          spawnIntervalRef.current = null;
          countdownIntervalRef.current = null;
          setActiveEffect(null);
          return 0;
        }
        return nextTime;
      });
    }, tickTime);
  };

  // Clean up out of bounds particles periodically
  useEffect(() => {
    cleanupIntervalRef.current = setInterval(() => {
      const now = Date.now();
      setParticles(prev => 
        // Filter out particles that must have completed their visual transit
        // Particle duration + 2s padding covers delays and slow rendering
        prev.filter(p => now - p.createdAt < (p.duration + 2.5) * 1000)
      );
    }, 1000);

    return () => {
      if (cleanupIntervalRef.current) clearInterval(cleanupIntervalRef.current);
      if (spawnIntervalRef.current) clearInterval(spawnIntervalRef.current);
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    };
  }, []);

  // Calculate percentages for gorgeous progress visualization
  const progressPercent = activeEffect ? (timeRemaining / 5.0) * 100 : 0;

  return (
    <div className="relative min-h-screen font-sans bg-[#0A0A0B] text-[#D1D1D6] flex flex-col justify-between overflow-hidden selection:bg-gold/30 selection:text-white">
      
      {/* 5-SECOND PARTICLE RENDER CANVAS (Absolute Overlay, no-mouse interference) */}
      <div 
        id="particle-stage" 
        className="absolute inset-0 pointer-events-none z-10 overflow-hidden"
      >
        {particles.map((p) => {
          if (p.type === 'snowflake') {
            return (
              <div
                key={p.id}
                className="absolute top-0 animate-snowflake"
                style={{
                  left: `${p.left}%`,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  '--duration': `${p.duration}s`,
                  '--wobble': `${p.wobble}px`,
                  opacity: 0,
                } as React.CSSProperties}
              >
                <svg viewBox="0 0 24 24" className={`w-full h-full ${p.color} filter drop-shadow-[0_0_8px_rgba(255,255,255,0.85)] drop-shadow-[0_0_15px_rgba(197,160,89,0.35)]`} fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="2" x2="12" y2="22" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                  <line x1="4.93" y1="19.07" x2="19.07" y2="4.93" />
                  <path d="M12 4 L9 7 M12 4 L15 7" />
                  <path d="M12 20 L9 17 M12 20 L15 17" />
                  <path d="M4 12 L7 9 M4 12 L7 15" />
                  <path d="M20 12 L17 9 M20 12 L17 15" />
                  <path d="M4.93 4.93 L8.46 6.34 M4.93 4.93 L6.34 8.46" />
                  <path d="M19.07 19.07 L15.54 17.66 M19.07 19.07 L17.66 15.54" />
                </svg>
              </div>
            );
          } else {
            return (
              <div
                key={p.id}
                className="absolute bottom-0 animate-balloon"
                style={{
                  left: `${p.left}%`,
                  width: `${p.size}px`,
                  height: `${p.size * 1.75}px`, // accommodates string
                  '--duration': `${p.duration}s`,
                  '--wobble': `${p.wobble}px`,
                  opacity: 0,
                } as React.CSSProperties}
              >
                <svg viewBox="0 0 40 70" className="w-full h-full filter drop-shadow-[0_8px_16px_rgba(0,0,0,0.7)] drop-shadow-[0_0_8px_rgba(197,160,89,0.25)]">
                  <defs>
                    <radialGradient id={`balloon-gloss-${p.id}`} cx="35%" cy="35%" r="65%">
                      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45"/>
                      <stop offset="55%" stopColor="#ffffff" stopOpacity="0"/>
                    </radialGradient>
                  </defs>
                  {/* Balloon main shape */}
                  <path 
                    d="M20 10 C6 10 4 28 8 36 C11 42 16 46 20 46 C24 46 29 42 32 36 C36 28 34 10 20 10 Z" 
                    fill={p.color}
                  />
                  {/* 3D Reflection Gloss */}
                  <path 
                    d="M20 10 C6 10 4 28 8 36 C11 42 16 46 20 46 C24 46 29 42 32 36 C36 28 34 10 20 10 Z" 
                    fill={`url(#balloon-gloss-${p.id})`}
                  />
                  {/* Tie Knot */}
                  <path d="M17 46 L23 46 L20 49 Z" fill={p.color} />
                  {/* Realistically wavy dangling string */}
                  <path 
                    d="M20 49 Q17 58 23 66 T19 75" 
                    stroke="#C5A059" 
                    strokeWidth="1" 
                    fill="none" 
                    opacity="0.4"
                  />
                </svg>
              </div>
            );
          }
        })}
      </div>

      {/* HEADER SECTION (Aethelgard Design) */}
      <header className="w-full px-8 py-5 border-b border-white/10 bg-[#0A0A0B]/80 backdrop-blur-md flex items-center justify-between z-20">
        <div className="flex flex-col">
          <span className="font-display italic text-2xl text-gold select-none tracking-wide">
            Aethelgard
          </span>
          <span className="text-[9px] uppercase tracking-[0.4em] text-stone-500 font-sans mt-0.5">
            Systems Interface
          </span>
        </div>
        <div className="flex gap-8 items-center text-[11px] uppercase tracking-widest text-[#D1D1D6] opacity-90 font-sans font-medium">
          <span className="hidden md:inline hover:text-gold transition-colors cursor-pointer">Diagnostics</span>
          <span className="hidden md:inline hover:text-gold transition-colors cursor-pointer">Environment</span>
          <span className="hidden md:inline hover:text-gold transition-colors cursor-pointer">Settings</span>
          <div className="flex items-center gap-2 text-gold font-mono text-xs bg-block border border-gold/30 px-3.5 py-1.5 rounded-md shadow-[0_0_15px_rgba(197,160,89,0.1)]">
            <Activity className="w-3 h-3 animate-pulse text-gold" />
            <span>SYS_STATUS: NOMINAL</span>
          </div>
        </div>
      </header>

      {/* CORE CONTROL CONSOLE CARD (Pristine centered glass shell) */}
      <main className="flex-grow flex items-center justify-center p-6 sm:p-12 z-20">
        <div id="control-console" className="w-full max-w-2xl bg-[#121214]/90 border border-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.85)] rounded-2xl p-8 transition-all duration-300">
          
          {/* Logo / Title within Console */}
          <div className="text-center mb-8 border-b border-white/5 pb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-black border border-gold/30 text-gold rounded-xl mb-4 shadow-[0_0_15px_rgba(197,160,89,0.15)]">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-[11px] uppercase tracking-[0.45em] text-gold font-mono block mb-2">
              Climate Modulation Console
            </span>
            <h1 className="text-3xl font-normal font-display tracking-tight text-white max-w-lg mx-auto leading-tight">
              Select your preferred <span className="italic">atmospheric manifestation</span>
            </h1>
            <p className="text-stone-400 text-xs mt-3 max-w-md mx-auto leading-relaxed">
              Calibrate physical vectors below to deploy custom snowflakes or floating balloons for exactly 5 seconds.
            </p>
          </div>

          {/* TWO PRIMARY DISCHARGE BUTTONS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            
            {/* BUTTON 1: SNOWFLAKES */}
            <button
              id="btn-snowflakes"
              onClick={handleSnowflakesClick}
              className={`relative overflow-hidden group border rounded-xl p-6 transition-all duration-300 flex flex-col items-center justify-center gap-4 text-center cursor-pointer ${
                activeEffect === 'snowflakes'
                  ? 'border-gold bg-[#1c1c1e] text-gold shadow-[0_0_25px_rgba(197,160,89,0.25)] ring-1 ring-gold/40 scale-[1.01]'
                  : 'border-white/10 bg-gradient-to-br from-neutral-900/40 to-black/40 text-stone-300 hover:border-gold/65 hover:text-gold hover:shadow-[0_0_15px_rgba(197,160,89,0.12)]'
              }`}
            >
              {/* Decorative side accent on active */}
              {activeEffect === 'snowflakes' && (
                <span className="absolute left-0 top-0 bottom-0 w-1 bg-gold" />
              )}
              
              <div className={`p-4 rounded-full transition-all duration-300 ${
                activeEffect === 'snowflakes' 
                  ? 'bg-gold text-neutral-950 animate-spin-slow shadow-[0_0_12px_rgba(197,160,89,0.4)]' 
                  : 'bg-neutral-950/80 border border-white/5 group-hover:bg-neutral-900 text-neutral-400 group-hover:text-gold'
              }`}>
                <Snowflake className="w-6 h-6" />
              </div>
              
              <div className="flex flex-col">
                <span className="font-semibold text-sm tracking-widest uppercase">Snowflakes</span>
                <span className="text-[10px] text-stone-500 mt-1 uppercase font-mono tracking-wider">
                  Transit: Top → Bottom
                </span>
              </div>
            </button>

            {/* BUTTON 2: BALLOONS */}
            <button
              id="btn-balloons"
              onClick={handleBalloonsClick}
              className={`relative overflow-hidden group border rounded-xl p-6 transition-all duration-300 flex flex-col items-center justify-center gap-4 text-center cursor-pointer ${
                activeEffect === 'balloons'
                  ? 'border-gold bg-[#1c1c1e] text-gold shadow-[0_0_25px_rgba(197,160,89,0.25)] ring-1 ring-gold/40 scale-[1.01]'
                  : 'border-white/10 bg-gradient-to-br from-neutral-900/40 to-black/40 text-stone-300 hover:border-gold/65 hover:text-gold hover:shadow-[0_0_15px_rgba(197,160,89,0.12)]'
              }`}
            >
              {/* Decorative side accent on active */}
              {activeEffect === 'balloons' && (
                <span className="absolute left-0 top-0 bottom-0 w-1 bg-gold" />
              )}
              
              <div className={`p-4 rounded-full transition-all duration-300 ${
                activeEffect === 'balloons' 
                  ? 'bg-gold text-neutral-950 animate-bounce shadow-[0_0_12px_rgba(197,160,89,0.4)]' 
                  : 'bg-neutral-950/80 border border-white/5 group-hover:bg-neutral-900 text-neutral-400 group-hover:text-gold'
              }`}>
                <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
                  <path d="M12 2a6 6 0 0 0-6 6c0 4.15 3.33 5.43 5 5.89V19h-1a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2h-1v-5.11c1.67-.46 5-1.74 5-5.89a6 6 0 0 0-6-6zm0 10c-1.54 0-4-.94-4-4s2.46-4 4-4 4 .94 4 4-2.46 4-4 4z" />
                </svg>
              </div>

              <div className="flex flex-col">
                <span className="font-semibold text-sm tracking-widest uppercase">Balloons</span>
                <span className="text-[10px] text-stone-500 mt-1 uppercase font-mono tracking-wider">
                  Transit: Bottom → Top
                </span>
              </div>
            </button>

          </div>

          {/* DYNAMIC PROGRESS TIMER BAR */}
          <div className="mb-6 bg-black/60 border border-white/5 rounded-lg p-5">
            <div className="flex items-center justify-between mb-3 text-[11px] font-mono">
              <div className="flex items-center gap-1.5 text-stone-400">
                <Timer className="w-3.5 h-3.5 text-gold" />
                <span>Simulation Stability Window</span>
              </div>
              <div className="text-gold font-semibold tracking-wider">
                {activeEffect ? `${timeRemaining.toFixed(1)}s EMITTING` : 'SYSTEM IDLE'}
              </div>
            </div>
            
            {/* Visual Bar */}
            <div className="w-full bg-neutral-950 h-2 rounded-full overflow-hidden border border-white/5">
              <div 
                className="h-full transition-all duration-100 rounded-full bg-gold"
                style={{ width: activeEffect ? `${progressPercent}%` : '0%', boxShadow: '0 0 8px rgba(197, 160, 89, 0.6)' }}
              />
            </div>
          </div>

          {/* TELEMETRY READOUTS */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 mb-8 text-xs font-mono">
            <div className="bg-black/40 border border-white/5 p-3 rounded-lg">
              <div className="text-stone-500 uppercase tracking-wider mb-1 text-[9px]">MODE ACTIVE</div>
              <div className="font-semibold text-white uppercase">
                {activeEffect ? activeEffect : 'IDLE'}
              </div>
            </div>
            <div className="bg-black/40 border border-white/5 p-3 rounded-lg">
              <div className="text-stone-500 uppercase tracking-wider mb-1 text-[9px]">ACTIVE NODES</div>
              <div className="font-semibold text-white">
                {particles.length} node{particles.length !== 1 ? 's' : ''}
              </div>
            </div>
            <div className="bg-black/40 border border-white/5 p-3 rounded-lg col-span-2 sm:col-span-1">
              <div className="text-stone-500 uppercase tracking-wider mb-1 text-[9px]">DIAMETER FOCUS</div>
              <div className="font-semibold text-white">
                {activeEffect === 'snowflakes' ? 'Medium (16-28px)' : activeEffect === 'balloons' ? 'Medium (32-46px)' : 'No Focus'}
              </div>
            </div>
          </div>

          {/* INTERACTIVE COMPOSER CONFIGURATORS */}
          <div className="border-t border-white/5 pt-6 mt-6">
            <h3 className="text-[10px] uppercase font-bold tracking-[0.2em] text-gold/80 mb-4 flex items-center gap-1.5 font-mono">
              <Wind className="w-3.5 h-3.5 text-gold" />
              Micro-Atmospheric Coefficients
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              
              {/* Configuration 1: Sway/Wobble intensity */}
              <div className="flex flex-col gap-1.5 text-xs text-stone-400">
                <span>Horizontal Sway Vector</span>
                <div className="grid grid-cols-3 bg-neutral-950 border border-white/5 p-1 rounded-lg text-xs font-mono">
                  {(['light', 'standard', 'gale'] as const).map((level) => (
                    <button
                      key={level}
                      onClick={() => setSwayIntensity(level)}
                      className={`py-1.5 rounded-md text-center uppercase text-[9px] tracking-widest font-medium transition-all cursor-pointer ${
                        swayIntensity === level 
                          ? 'bg-gold text-neutral-950 font-bold shadow-[0_0_10px_rgba(197,160,89,0.25)]' 
                          : 'text-stone-500 hover:text-stone-300 hover:bg-white/5'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              {/* Configuration 2: Speed / Flow time */}
              <div className="flex flex-col gap-1.5 text-xs text-stone-400">
                <span>Flow Velocity Factor</span>
                <div className="grid grid-cols-3 bg-neutral-950 border border-white/5 p-1 rounded-lg text-xs font-mono">
                  {(['serene', 'standard', 'dynamic'] as const).map((speed) => (
                    <button
                      key={speed}
                      onClick={() => setSimulationSpeed(speed)}
                      className={`py-1.5 rounded-md text-center uppercase text-[9px] tracking-widest font-medium transition-all cursor-pointer ${
                        simulationSpeed === speed 
                          ? 'bg-gold text-neutral-950 font-bold shadow-[0_0_10px_rgba(197,160,89,0.25)]' 
                          : 'text-stone-500 hover:text-stone-300 hover:bg-white/5'
                      }`}
                    >
                      {speed}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>

          {/* RESET / EMISSIONS BYPASS SYSTEM */}
          <div className="mt-8 flex justify-center">
            <button
              onClick={clearAllSimulation}
              className="px-5 py-2.5 bg-neutral-950 hover:bg-red-950/20 border border-white/10 hover:border-red-900/40 text-stone-400 hover:text-red-400 rounded-lg text-xs font-mono tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Bypass Simulation Emitter
            </button>
          </div>

        </div>
      </main>

      {/* FOOTER LEGEND */}
      <footer className="w-full border-t border-white/10 bg-black/30 backdrop-blur-md px-12 py-6 text-[10px] uppercase tracking-widest text-stone-500 z-20 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-2 text-left">
          <div>Status: <span className="text-white">Nominal</span></div>
          <div>Location: <span className="text-white font-mono">Sector 7G</span></div>
          <div>Temp: <span className="text-white font-mono">18°C</span></div>
          <div>Effect: <span className="text-gold uppercase font-semibold">{activeEffect ? activeEffect : 'None'}</span></div>
        </div>
        <div className="text-[10px] uppercase tracking-[0.3em] opacity-80 text-stone-600 italic">
          Aethelgard Dynamics &copy; 2026
        </div>
      </footer>

    </div>
  );
}
