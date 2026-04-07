import { useState, useMemo } from 'react';
import { 
  Thermometer, 
  Wind, 
  Zap, 
  ArrowRight, 
  ArrowDown, 
  ArrowLeft, 
  ArrowUp, 
  Settings2, 
  Info,
  Droplets,
  Flame,
  Activity
} from 'lucide-react';
import { 
  ScatterChart, 
  Scatter, 
  XAxis, 
  YAxis, 
  ZAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Line, 
  ComposedChart,
  Area
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { calculateCycle, getSaturationCurve } from './lib/thermo';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [tEvap] = useState(-10);
  const [tCond] = useState(40);
  const [efficiency] = useState(0.85);
  const [massFlow] = useState(0.05);

  const cycle = useMemo(() => calculateCycle(tEvap, tCond, efficiency), [tEvap, tCond, efficiency]);
  const powerInput = cycle.wIn * massFlow;
  const coolingCapacity = cycle.qIn * massFlow;
  const heatingCapacity = cycle.qOut * massFlow;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col items-center justify-center p-4">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center justify-center gap-2">
          <Droplets className="text-blue-500" />
          Esquema do Ciclo Frigorífico
        </h1>
        <p className="text-slate-500">Representação animada do ciclo de compressão de vapor</p>
      </header>

      <main className="w-full max-w-4xl">
        <section className="bg-white p-8 md:p-12 rounded-3xl shadow-xl border border-slate-200 relative overflow-hidden">
          <div className="absolute top-6 right-6 flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-widest">
            <Activity size={14} className="animate-pulse" />
            Sistema em Operação
          </div>
          
          <div className="relative h-[500px] w-full flex items-center justify-center">
            {/* Components */}
            {/* Compressor (Right) */}
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="absolute right-0 top-1/2 -translate-y-1/2 w-36 h-36 bg-slate-800 rounded-full flex flex-col items-center justify-center text-white shadow-2xl z-10 border-4 border-slate-700"
            >
              <Zap size={40} className="text-yellow-400 mb-1" />
              <span className="text-xs font-bold uppercase">Compressor</span>
              <div className="mt-1 px-2 py-0.5 bg-slate-700 rounded text-[10px] font-mono">
                {powerInput.toFixed(2)} kW
              </div>
            </motion.div>

            {/* Condenser (Top) */}
            <motion.div 
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="absolute top-0 left-1/2 -translate-x-1/2 w-56 h-24 bg-red-500 rounded-2xl flex flex-col items-center justify-center text-white shadow-xl z-10 border-4 border-red-400"
            >
              <Flame size={32} className="mb-1" />
              <span className="text-xs font-bold uppercase">Condensador</span>
              <div className="mt-1 px-2 py-0.5 bg-red-600 rounded text-[10px] font-mono">
                Q_out: {heatingCapacity.toFixed(2)} kW
              </div>
            </motion.div>

            {/* Expansion Valve (Left) */}
            <motion.div 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="absolute left-0 top-1/2 -translate-y-1/2 w-28 h-28 bg-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-600 shadow-lg z-10 border-4 border-white rotate-45"
            >
              <div className="-rotate-45 flex flex-col items-center">
                <Settings2 size={32} className="mb-1" />
                <span className="text-[10px] font-bold uppercase text-center leading-tight">Válvula de<br/>Expansão</span>
              </div>
            </motion.div>

            {/* Evaporator (Bottom) */}
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="absolute bottom-0 left-1/2 -translate-x-1/2 w-56 h-24 bg-blue-500 rounded-2xl flex flex-col items-center justify-center text-white shadow-xl z-10 border-4 border-blue-400"
            >
              <Wind size={32} className="mb-1" />
              <span className="text-xs font-bold uppercase">Evaporador</span>
              <div className="mt-1 px-2 py-0.5 bg-blue-600 rounded text-[10px] font-mono">
                Q_in: {coolingCapacity.toFixed(2)} kW
              </div>
            </motion.div>

            {/* Connecting Pipes & Flow Animation */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 600 400">
              <defs>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>

              {/* Pipe Paths */}
              {/* 1 -> 2 (Evap to Comp) */}
              <path d="M 300 350 L 500 350 L 500 250" fill="none" stroke="#94a3b8" strokeWidth="12" strokeLinecap="round" />
              {/* 2 -> 3 (Comp to Cond) */}
              <path d="M 500 150 L 500 50 L 350 50" fill="none" stroke="#ef4444" strokeWidth="12" strokeLinecap="round" />
              {/* 3 -> 4 (Cond to Valve) */}
              <path d="M 250 50 L 100 50 L 100 150" fill="none" stroke="#ef4444" strokeWidth="12" strokeLinecap="round" />
              {/* 4 -> 1 (Valve to Evap) */}
              <path d="M 100 250 L 100 350 L 250 350" fill="none" stroke="#3b82f6" strokeWidth="12" strokeLinecap="round" />

              {/* Flow Particles */}
              <FlowParticles path="M 300 350 L 500 350 L 500 250" color="#3b82f6" speed={2} />
              <FlowParticles path="M 500 150 L 500 50 L 350 50" color="#ef4444" speed={1.5} />
              <FlowParticles path="M 250 50 L 100 50 L 100 150" color="#ef4444" speed={3} />
              <FlowParticles path="M 100 250 L 100 350 L 250 350" color="#3b82f6" speed={4} />
            </svg>

            {/* State Labels */}
            <div className="absolute right-16 bottom-28 bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-mono shadow-sm z-20">
              <span className="text-blue-500 font-bold">1:</span> {cycle.states[0].t.toFixed(1)}°C
            </div>
            <div className="absolute right-16 top-28 bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-mono shadow-sm z-20">
              <span className="text-red-500 font-bold">2:</span> {cycle.states[1].t.toFixed(1)}°C
            </div>
            <div className="absolute left-16 top-28 bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-mono shadow-sm z-20">
              <span className="text-red-500 font-bold">3:</span> {cycle.states[2].t.toFixed(1)}°C
            </div>
            <div className="absolute left-16 bottom-28 bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-mono shadow-sm z-20">
              <span className="text-blue-500 font-bold">4:</span> {cycle.states[3].t.toFixed(1)}°C
            </div>
          </div>
        </section>

      </main>

      <footer className="mt-12 text-slate-400 text-xs uppercase tracking-widest font-medium text-center">
        R-134a Refrigeration Cycle Visualization • Desenvolvido para fins didáticos
      </footer>
    </div>
  );
}

function FlowParticles({ path, color, speed = 1 }: { path: string; color: string; speed?: number }) {
  return (
    <>
      {[0, 0.2, 0.4, 0.6, 0.8].map((offset) => (
        <motion.circle
          key={offset}
          r="4"
          fill={color}
          initial={{ offsetDistance: `${offset * 100}%` }}
          animate={{ offsetDistance: `${(offset + 1) * 100}%` }}
          transition={{
            duration: 4 / speed,
            repeat: Infinity,
            ease: "linear",
          }}
          style={{ offsetPath: `path("${path}")` }}
        />
      ))}
    </>
  );
}
