import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

function Unauthorized() {
  const containerVariants = {
    initial: { opacity: 0, scale: 0.95 },
    animate: { 
      opacity: 1, 
      scale: 1,
      transition: { duration: 0.3, staggerChildren: 0.1 } 
    }
  };

  const itemVariants = {
    initial: { opacity: 0, x: -10 },
    animate: { opacity: 1, x: 0 }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 font-mono relative overflow-hidden">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 opacity-5 pointer-events-none" 
           style={{ backgroundImage: 'linear-gradient(#4ade80 1px, transparent 1px), linear-gradient(90deg, #4ade80 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      <motion.div 
        variants={containerVariants}
        initial="initial"
        animate="animate"
        className="max-w-xl w-full bg-black border-2 border-red-900 shadow-[0_0_30px_rgba(153,27,27,0.2)]"
      >
        {/* Header Bar */}
        <div className="bg-red-900/20 border-b-2 border-red-900 px-4 py-2 flex justify-between items-center">
          <span className="text-red-500 text-xs font-bold tracking-tighter">SECURE_KERNEL_REJECTION</span>
          <div className="flex gap-1">
            <div className="w-2 h-2 bg-red-600 animate-pulse" />
          </div>
        </div>

        <div className="p-8">
          <motion.div variants={itemVariants} className="mb-6">
            <h1 className="text-7xl font-black text-red-600 italic tracking-tighter">
              403
            </h1>
            <div className="h-1 w-20 bg-red-600 mt-1" />
          </motion.div>
          
          <motion.div variants={itemVariants} className="space-y-6">
            <div className="bg-red-950/30 border-l-4 border-red-600 p-4">
              <p className="text-red-400 font-bold mb-1">UNAUTHORIZED ATTEMPT DETECTED</p>
              <p className="text-zinc-400 text-sm">
                Your credentials do not grant access to this secure node. 
                IP address and session details have been recorded.
              </p>
            </div>

            <div className="text-zinc-500 text-xs space-y-1">
              <p>{'>'} STACK_TRACE: PERMISSION_SCOPE_MISMATCH</p>
              <p>{'>'} AUTH_LEVEL: GUEST_DEFAULT</p>
              <p>{'>'} STATUS: REJECTED</p>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="mt-10">
            <Link
              to="/"
              className="group relative flex items-center justify-between border border-zinc-700 bg-zinc-900 hover:bg-white hover:text-black px-6 py-4 transition-all duration-300"
            >
              <span className="font-bold tracking-widest text-sm uppercase italic">
                Back to Safe Zone
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs">EXIT_SYSTEM</span>
                <motion.div 
                  animate={{ x: [0, 5, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  →
                </motion.div>
              </div>
            </Link>
          </motion.div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-zinc-800 flex justify-between items-center">
          <span className="text-[10px] text-zinc-600">ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}</span>
          <span className="text-[10px] text-red-900 font-bold">CORE_LOCKDOWN_ACTIVE</span>
        </div>
      </motion.div>
    </div>
  );
}

export default Unauthorized;