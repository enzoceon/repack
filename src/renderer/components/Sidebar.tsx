import React from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Radar,
  CheckSquare,
  Archive,
  RefreshCw,
  Bot,
  Settings,
  HardDrive,
  FileCheck2,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedCount: number;
  totalSizeMb: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  selectedCount,
  totalSizeMb,
}) => {
  const { isDark } = useTheme();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, keyNum: '1' },
    { id: 'scan', label: 'Scan & Discover', icon: Radar, keyNum: '2' },
    { id: 'selection', label: 'Selection & Rules', icon: CheckSquare, keyNum: '3', badge: selectedCount > 0 ? selectedCount : undefined },
    { id: 'package', label: 'Package & Export', icon: Archive, keyNum: '4' },
    { id: 'restore', label: 'Restore Studio', icon: RefreshCw, keyNum: '5' },
    { id: 'ai-prompt', label: 'AI Companion', icon: Bot, keyNum: '6' },
    { id: 'settings', label: 'Settings', icon: Settings, keyNum: '7' },
  ];

  return (
    <aside className="w-64 bg-slate-50/90 dark:bg-[#0A0E17]/95 hairline-r flex flex-col justify-between p-3 select-none backdrop-blur-2xl z-40 transition-colors">
      {/* Navigation Section */}
      <div className="space-y-3">
        <div className="px-3 pt-2 pb-1 flex items-center justify-between text-[11px] font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase font-mono">
          <div className="flex items-center space-x-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
            <span>Workspace</span>
          </div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-normal">Ctrl 1-7</span>
        </div>

        <nav className="space-y-1 relative">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full relative flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-colors ${
                  isActive
                    ? 'text-cyan-700 dark:text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-white/[0.04]'
                }`}
              >
                {/* Framer Motion Sliding Pill */}
                {isActive && (
                  <motion.div
                    layoutId="activeTabPill"
                    transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                    className="absolute inset-0 rounded-xl bg-cyan-500/15 dark:bg-gradient-to-r dark:from-cyan-500/15 dark:via-cyan-500/10 dark:to-transparent border border-cyan-500/40 shadow-[0_0_15px_rgba(6,182,212,0.12)]"
                  />
                )}

                <div className="relative z-10 flex items-center space-x-3">
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive ? 'text-cyan-600 dark:text-cyan-400 drop-shadow-[0_0_6px_rgba(6,182,212,0.5)]' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                <div className="relative z-10 flex items-center space-x-1.5">
                  {item.badge !== undefined && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-semibold ${
                        isActive
                          ? 'bg-cyan-500 text-slate-950 font-bold'
                          : 'bg-slate-200 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  <span className="text-[10px] font-mono text-slate-400 dark:text-slate-600">
                    {item.keyNum}
                  </span>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Persistent Precision Telemetry Widget */}
      <div className="surface-card rounded-2xl p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
            <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 tracking-tight">Active Payload</span>
          </div>
          <span className="text-[10px] font-mono text-cyan-600 dark:text-cyan-400 font-semibold bg-cyan-500/10 dark:bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/25">
            STAGED
          </span>
        </div>

        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center space-x-1.5">
              <FileCheck2 className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
              <span className="text-[11px]">Selected Files</span>
            </span>
            <span className="font-mono text-slate-800 dark:text-slate-200 font-bold tabular-nums">
              {selectedCount.toLocaleString()}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center space-x-1.5">
              <HardDrive className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
              <span className="text-[11px]">Est. Archive Size</span>
            </span>
            <span className="font-mono text-cyan-600 dark:text-cyan-300 font-bold tabular-nums">
              {totalSizeMb > 1024
                ? `${(totalSizeMb / 1024).toFixed(2)} GB`
                : `${totalSizeMb.toFixed(1)} MB`}
            </span>
          </div>
        </div>

        {/* Precision Progress Bar */}
        <div className="w-full bg-slate-200 dark:bg-black/40 h-1.5 rounded-full overflow-hidden p-[1px] border border-slate-300 dark:border-white/[0.06]">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 shadow-[0_0_8px_rgba(6,182,212,0.6)]"
            animate={{ width: `${Math.min(100, Math.max(6, (selectedCount / 300) * 100))}%` }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          />
        </div>
      </div>
    </aside>
  );
};
