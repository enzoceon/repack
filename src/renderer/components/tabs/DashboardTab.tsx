import React from 'react';
import { motion } from 'framer-motion';
import {
  Radar,
  RefreshCw,
  HardDrive,
  Code2,
  Cpu,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Layers,
  Activity,
  FileCheck2,
  Monitor,
  Download,
  Image as ImageIcon,
  Music,
  Video,
  Folder,
} from 'lucide-react';
import { DriveInfo } from '../../../shared/types';
import { useTheme } from '../../context/ThemeContext';

interface DashboardTabProps {
  drives: DriveInfo[];
  scannedFilesCount: number;
  selectedFilesCount: number;
  totalSizeMb: number;
  onNavigate: (tab: string) => void;
  onQuickScan: () => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  drives,
  scannedFilesCount,
  selectedFilesCount,
  totalSizeMb,
  onNavigate,
  onQuickScan,
}) => {
  const { isDark } = useTheme();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="flex-1 overflow-y-auto p-8 space-y-8"
    >
      {/* Hero Showcase Card with User's 3D Logo */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-100/80 dark:bg-[#121A26] p-8 border border-slate-200 dark:border-white/[0.08] shadow-sm">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-600 dark:text-cyan-300 text-xs font-semibold tracking-tight mb-3">
              <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
              <span>Intelligent Environment Restoration & Backup</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight mb-3">
              Pack Once. <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-blue-600 dark:from-cyan-300 dark:to-blue-400">Restore Anywhere.</span>
            </h1>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl font-normal mb-6">
              Capture your entire development workspace, projects, toolchains, configurations, and directory trees into one self-contained portable ZIP archive with embedded LLM reconstruction protocols.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onQuickScan}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-cyan-500 hover:from-cyan-300 hover:to-cyan-400 text-slate-950 font-bold text-xs flex items-center space-x-2 shadow-md transition-all"
              >
                <Radar className="w-4 h-4 stroke-[2.5]" />
                <span>Launch Discovery Engine</span>
                <ArrowRight className="w-4 h-4 stroke-[2]" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onNavigate('restore')}
                className="px-5 py-2.5 rounded-xl bg-slate-200/60 dark:bg-white/[0.05] hover:bg-slate-300/60 dark:hover:bg-white/[0.09] active:bg-white/[0.12] text-slate-800 dark:text-white font-semibold text-xs flex items-center space-x-2 border border-slate-300 dark:border-white/[0.1] transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-400" />
                <span>Restore from Backup</span>
              </motion.button>
            </div>
          </div>

          {/* 3D Brand Logo Highlight */}
          <div className="flex-shrink-0 flex items-center justify-center p-2 select-none">
            <motion.img
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.4 }}
              src="./logo.png"
              alt="REPACK Flagship Mark"
              draggable={false}
              onDragStart={(e) => e.preventDefault()}
              onContextMenu={(e) => e.preventDefault()}
              data-protected-logo="true"
              className="w-32 h-32 object-contain select-none pointer-events-none"
            />
          </div>
        </div>
      </div>

      {/* Accessible Storage Drives */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <HardDrive className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
            <h2 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Accessible Windows Drives
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-500">{drives.length} Drives Indexed</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {drives.map((drive) => {
            const usedGb = (drive.usedBytes / (1024 * 1024 * 1024)).toFixed(1);
            const totalGb = (drive.totalBytes / (1024 * 1024 * 1024)).toFixed(1);
            const percent = drive.totalBytes > 0 ? Math.round((drive.usedBytes / drive.totalBytes) * 100) : 0;

            return (
              <motion.div
                key={drive.letter}
                whileHover={{ y: -2 }}
                className="surface-card surface-interactive rounded-2xl p-5 space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/10 dark:bg-cyan-950/70 border border-cyan-500/30 flex items-center justify-center text-cyan-600 dark:text-cyan-400 font-mono font-bold text-base shadow-sm flex-shrink-0">
                      {drive.letter}
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 dark:text-white text-sm truncate">{drive.label}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                        {usedGb} GB / {totalGb} GB
                      </div>
                    </div>
                  </div>
                  {drive.isSystem && (
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/25 font-mono flex-shrink-0">
                      System
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="text-[11px]">Storage Allocation</span>
                    <span className="font-mono text-slate-700 dark:text-slate-300 font-semibold">{percent}%</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-black/40 h-2 rounded-full overflow-hidden p-[1px] border border-slate-300 dark:border-white/[0.06]">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        percent > 85
                          ? 'bg-gradient-to-r from-amber-400 to-rose-500'
                          : 'bg-gradient-to-r from-cyan-400 to-blue-500'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(2, percent))}%` }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('scan')}
                  className="w-full py-2 text-xs text-slate-700 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-white bg-slate-100 dark:bg-white/[0.04] hover:bg-slate-200 dark:hover:bg-white/[0.08] active:bg-white/[0.12] rounded-xl transition-colors flex items-center justify-center space-x-1.5 font-medium border border-slate-200 dark:border-white/[0.05]"
                >
                  <span>Select for Scan</span>
                  <ArrowRight className="w-3 h-3 text-cyan-500 dark:text-cyan-400" />
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Quick Windows User Libraries & Daily Folders */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Folder className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
            <h2 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Windows User Libraries & Daily Folders
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('scan')}
            className="text-xs text-cyan-600 dark:text-cyan-400 hover:underline flex items-center space-x-1"
          >
            <span>Auto-Detect & Configure</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {[
            { name: 'Desktop', icon: Monitor, color: 'text-cyan-500', bg: 'bg-cyan-500/10' },
            { name: 'Documents', icon: FileCheck2, color: 'text-blue-500', bg: 'bg-blue-500/10' },
            { name: 'Downloads', icon: Download, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
            { name: 'Pictures', icon: ImageIcon, color: 'text-purple-500', bg: 'bg-purple-500/10' },
            { name: 'Music', icon: Music, color: 'text-rose-500', bg: 'bg-rose-500/10' },
            { name: 'Videos', icon: Video, color: 'text-amber-500', bg: 'bg-amber-500/10' },
          ].map((lib) => {
            const Icon = lib.icon;
            return (
              <button
                key={lib.name}
                type="button"
                onClick={() => onNavigate('scan')}
                className="surface-card surface-interactive rounded-xl p-3 flex flex-col items-center justify-center space-y-2 text-center group"
              >
                <div className={`w-8 h-8 rounded-lg ${lib.bg} flex items-center justify-center ${lib.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-cyan-500 transition-colors">
                  {lib.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Flagship Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="surface-card rounded-2xl p-6 space-y-2.5">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 dark:bg-cyan-950/70 border border-cyan-500/25 flex items-center justify-center text-cyan-600 dark:text-cyan-400 shadow-sm">
            <Code2 className="w-5 h-5 stroke-[2]" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">1:1 Absolute Paths Preserved</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
            Every file's original absolute drive location is preserved in the manifest. Hierarchies are reconstructed without flattened folders.
          </p>
        </div>

        <div className="surface-card rounded-2xl p-6 space-y-2.5">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 dark:bg-purple-950/70 border border-purple-500/25 flex items-center justify-center text-purple-600 dark:text-purple-400 shadow-sm">
            <Cpu className="w-5 h-5 stroke-[2]" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">Autonomous AI Reconstruction</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
            Includes AI_RESTORE_PROMPT.md so ChatGPT, Claude, and Gemini can automatically understand, map, and reconstruct your previous system.
          </p>
        </div>

        <div className="surface-card rounded-2xl p-6 space-y-2.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 dark:bg-emerald-950/70 border border-emerald-500/25 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-sm">
            <ShieldCheck className="w-5 h-5 stroke-[2]" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">Bit-for-Bit Hash Integrity</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
            Every archived file is hashed with SHA-256 during streaming. Verify authenticity before extraction with zero corruption.
          </p>
        </div>
      </div>
    </motion.div>
  );
};
