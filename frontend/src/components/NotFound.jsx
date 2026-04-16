import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

function NotFound() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 font-mono relative overflow-hidden">
      {/* Background Scanning Beam */}
      <motion.div 
        animate={{ y: [-100, 1000] }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0 w-full h-[2px] bg-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.5)] z-0 pointer-events-none"
      />

      <div className="z-10 text-center max-w-lg">
        {/* Large Geometric 404 */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative inline-block mb-8"
        >
          <h1 className="text-[12rem] font-black leading-none text-transparent bg-clip-text bg-gradient-to-b from-emerald-500 to-slate-900 opacity-20 select-none">
            404
          </h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.span 
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              className="text-4xl font-bold text-white tracking-[0.5em] whitespace-nowrap overflow-hidden border-r-4 border-emerald-500"
            >
              LOST_IN_SPACE
            </motion.span>
          </div>
        </motion.div>

        {/* Minimalist Info Block */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="space-y-6"
        >
          <div className="flex items-center justify-center gap-4 text-emerald-500/60 text-xs tracking-widest uppercase">
            <span>Lat: 0.0000</span>
            <div className="w-1 h-1 bg-zinc-700 rounded-full" />
            <span>Long: 0.0000</span>
            <div className="w-1 h-1 bg-zinc-700 rounded-full" />
            <span>Sector: NULL</span>
          </div>

          <p className="text-zinc-400 text-sm leading-relaxed max-w-sm mx-auto">
            The requested resource has been moved, deleted, or never existed in this dimension. 
          </p>

          <div className="pt-8">
            <Link
              to="/"
              className="relative px-8 py-3 bg-transparent border border-emerald-500/30 text-emerald-500 text-sm hover:bg-emerald-500 hover:text-slate-950 transition-all duration-300 group inline-block"
            >
              {/* Corner Accents */}
              <div className="absolute -top-[1px] -left-[1px] w-2 h-2 border-t border-l border-emerald-500" />
              <div className="absolute -bottom-[1px] -right-[1px] w-2 h-2 border-b border-r border-emerald-500" />
              
              <span className="relative z-10 tracking-[0.2em] font-bold">
                RETURN_TO_BASE
              </span>
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Subtle UI Footer */}
      <div className="absolute bottom-10 left-10 text-[10px] text-zinc-600 font-bold tracking-tighter opacity-30 uppercase">
        System_State: Disconnected <br />
        Protocol: Void_Navigation
      </div>
    </div>
  );
}

export default NotFound;