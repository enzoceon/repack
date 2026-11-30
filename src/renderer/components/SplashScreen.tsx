import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [statusText, setStatusText] = useState('Initializing REPACK Environment Engine...');
  const [progress, setProgress] = useState(15);

  useEffect(() => {
    const t1 = setTimeout(() => {
      setStatusText('Indexing Windows Storage & User Libraries...');
      setProgress(45);
    }, 400);

    const t2 = setTimeout(() => {
      setStatusText('Mounting AI Restoration & Manifest Protocols...');
      setProgress(85);
    }, 850);

    const t3 = setTimeout(() => {
      setStatusText('Workspace Ready');
      setProgress(100);
    }, 1250);

    const t4 = setTimeout(() => {
      onComplete();
    }, 1500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#070B12] text-white select-none overflow-hidden"
    >
      {/* Radial Background Accent */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-cyan-500/[0.08] blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center text-center max-w-sm px-6">
        {/* 3D Brand Logo with Pulse */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: [0.8, 1.05, 1], opacity: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="relative mb-6 select-none pointer-events-none"
        >
          <img
            src="./logo.png"
            alt="REPACK"
            draggable={false}
            onDragStart={(e) => e.preventDefault()}
            onContextMenu={(e) => e.preventDefault()}
            data-protected-logo="true"
            className="w-28 h-28 object-contain drop-shadow-[0_10px_35px_rgba(6,182,212,0.5)] select-none pointer-events-none"
          />
        </motion.div>

        {/* Brand Name & Tagline */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="space-y-1.5 mb-8"
        >
          <div className="flex items-center justify-center space-x-2">
            <h1 className="text-2xl font-black tracking-tight text-white font-sans">
              REPACK
            </h1>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
              v1.3.0
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium tracking-wide">
            Pack Once. Restore Anywhere.
          </p>
        </motion.div>

        {/* Shimmer Progress Track */}
        <div className="w-64 space-y-2">
          <div className="w-full bg-white/[0.08] h-1.5 rounded-full overflow-hidden p-[1px] border border-white/[0.08]">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-cyan-300 to-blue-500 shadow-[0_0_12px_rgba(6,182,212,0.8)]"
              initial={{ width: '10%' }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-1">
            <span className="truncate max-w-[190px]">{statusText}</span>
            <span className="text-cyan-400 font-bold tabular-nums">{progress}%</span>
          </div>
        </div>

        {/* Subtle Bottom Credit */}
        <p className="text-[10px] text-slate-600 mt-12 font-mono tracking-wider uppercase">
          Autonomous Environment Engine • Windows Desktop
        </p>
      </div>
    </motion.div>
  );
};
