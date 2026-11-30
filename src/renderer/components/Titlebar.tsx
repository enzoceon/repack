import React from 'react';
import { Minus, Square, X, ShieldCheck } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface TitlebarProps {
  activeTab: string;
}

export const Titlebar: React.FC<TitlebarProps> = () => {
  const { isDark } = useTheme();

  const handleMinimize = () => {
    (window as any).repackApi?.minimizeWindow();
  };

  const handleMaximize = () => {
    (window as any).repackApi?.maximizeWindow();
  };

  const handleClose = () => {
    (window as any).repackApi?.closeWindow();
  };

  return (
    <header className="h-10 w-full bg-slate-100/90 dark:bg-[#080C13]/90 hairline-b flex items-center justify-between px-3 select-none titlebar-drag z-50 backdrop-blur-xl">
      {/* Brand & User 3D Logo */}
      <div className="flex items-center space-x-2.5 titlebar-nodrag select-none">
        <img
          src="./logo.png"
          alt="REPACK Logo"
          draggable={false}
          onDragStart={(e) => e.preventDefault()}
          onContextMenu={(e) => e.preventDefault()}
          data-protected-logo="true"
          className="w-5 h-5 object-contain drop-shadow-[0_2px_6px_rgba(6,182,212,0.4)] select-none pointer-events-none"
        />
        <span className="font-extrabold text-xs tracking-wider text-slate-900 dark:text-white uppercase font-sans">
          REPACK
        </span>
        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 hidden sm:inline">
          Pack Once. Restore Anywhere.
        </span>
        <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 font-mono font-medium">
          v1.4.0
        </span>
      </div>

      {/* Center status & System Engine Pulse */}
      <div className="hidden md:flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400 bg-slate-200/50 dark:bg-white/[0.04] px-3 py-1 rounded-full border border-slate-300/50 dark:border-white/[0.06] shadow-sm">
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
        <span className="text-[11px] font-medium tracking-tight text-slate-700 dark:text-slate-300">
          Autonomous Environment Engine
        </span>
      </div>

      {/* Native Windows Window Controls */}
      <div className="flex items-center space-x-0.5 titlebar-nodrag">
        <button
          onClick={handleMinimize}
          className="w-7 h-6 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/[0.08] active:bg-slate-300/80 rounded transition-colors"
          title="Minimize"
        >
          <Minus className="w-3.5 h-3.5 stroke-[1.5]" />
        </button>
        <button
          onClick={handleMaximize}
          className="w-7 h-6 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/[0.08] active:bg-slate-300/80 rounded transition-colors"
          title="Maximize"
        >
          <Square className="w-3 h-3 stroke-[1.5]" />
        </button>
        <button
          onClick={handleClose}
          className="w-7 h-6 flex items-center justify-center text-slate-500 hover:text-white dark:text-slate-400 dark:hover:text-white hover:bg-rose-500 active:bg-rose-600 rounded transition-colors"
          title="Close"
        >
          <X className="w-3.5 h-3.5 stroke-[1.5]" />
        </button>
      </div>
    </header>
  );
};
