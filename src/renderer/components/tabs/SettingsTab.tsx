import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Settings,
  ShieldCheck,
  Moon,
  Sun,
  Laptop,
  FolderMinus,
  Lock,
  Layers,
  Heart,
  Check,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
  ExternalLink,
  Shield,
  Zap,
  Terminal,
  Cpu,
  FolderGit2,
  CheckCircle2,
  HardDrive,
  Code2,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { CustomSwitch } from '../ui/CustomSwitch';

export const SettingsTab: React.FC = () => {
  const { theme, setTheme, isDark } = useTheme();
  const [warnSensitive, setWarnSensitive] = useState(true);
  const [smartSkipNodeModules, setSmartSkipNodeModules] = useState(true);
  const [zoomLevel, setZoomLevel] = useState<number>(() => {
    try {
      const z = localStorage.getItem('repack_zoom');
      return z ? parseFloat(z) : 1;
    } catch {
      return 1;
    }
  });

  React.useEffect(() => {
    const handleZoomUpdate = (e: any) => {
      if (e.detail) setZoomLevel(e.detail);
    };
    window.addEventListener('repack-zoom-changed', handleZoomUpdate);
    return () => window.removeEventListener('repack-zoom-changed', handleZoomUpdate);
  }, []);

  const defaultIgnorePatterns = [
    'node_modules',
    'target',
    '.cache',
    '__pycache__',
    'bin',
    'obj',
    '.gradle',
    '.next',
    'vendor',
    'AppData\\Local\\Temp',
    '$Recycle.Bin',
    'System Volume Information',
  ];

  const handleZoomChange = (delta: number) => {
    const newZoom = Math.min(1.5, Math.max(0.7, Math.round((zoomLevel + delta) * 100) / 100));
    setZoomLevel(newZoom);
    try {
      (document.body.style as any).zoom = newZoom;
      localStorage.setItem('repack_zoom', newZoom.toString());
    } catch {
      // ignore
    }
  };

  const handleResetZoom = () => {
    setZoomLevel(1);
    try {
      (document.body.style as any).zoom = 1;
      localStorage.setItem('repack_zoom', '1');
    } catch {
      // ignore
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="flex-1 overflow-y-auto p-8 space-y-6"
    >
      {/* Top Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2.5">
          <Settings className="w-6 h-6 text-cyan-500 dark:text-cyan-400 stroke-[2.2]" />
          <span>Application Settings & Preferences</span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Real dual-theme mode, UI scaling, scanning performance, and security rules.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Appearance & Theme (100% Real, Working) */}
        <div className="surface-card rounded-2xl p-6 space-y-4">
          <h2 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center space-x-2">
            <Sun className="w-4 h-4 text-cyan-500 dark:text-cyan-400 stroke-[2]" />
            <span>Theme & Visual Mode</span>
          </h2>

          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`p-3.5 rounded-xl border flex flex-col items-center space-y-2 transition-all ${
                theme === 'dark'
                  ? 'bg-cyan-500/15 border-cyan-500 text-cyan-600 dark:text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                  : 'bg-slate-100 dark:bg-[#080C13] border-slate-200 dark:border-white/[0.06] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Moon className="w-5 h-5" />
              <span className="text-xs font-semibold">Dark Obsidian</span>
              {theme === 'dark' && <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500 text-slate-950 font-bold">Active</span>}
            </button>

            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`p-3.5 rounded-xl border flex flex-col items-center space-y-2 transition-all ${
                theme === 'light'
                  ? 'bg-cyan-500/15 border-cyan-500 text-cyan-600 dark:text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                  : 'bg-slate-100 dark:bg-[#080C13] border-slate-200 dark:border-white/[0.06] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Sun className="w-5 h-5" />
              <span className="text-xs font-semibold">Pure Light</span>
              {theme === 'light' && <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500 text-slate-950 font-bold">Active</span>}
            </button>

            <button
              type="button"
              onClick={() => setTheme('system')}
              className={`p-3.5 rounded-xl border flex flex-col items-center space-y-2 transition-all ${
                theme === 'system'
                  ? 'bg-cyan-500/15 border-cyan-500 text-cyan-600 dark:text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                  : 'bg-slate-100 dark:bg-[#080C13] border-slate-200 dark:border-white/[0.06] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Laptop className="w-5 h-5" />
              <span className="text-xs font-semibold">Windows Sync</span>
              {theme === 'system' && <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500 text-slate-950 font-bold">Active</span>}
            </button>
          </div>
        </div>

        {/* UI Zoom Scaling */}
        <div className="surface-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center space-x-2">
              <ZoomIn className="w-4 h-4 text-cyan-500 dark:text-cyan-400 stroke-[2]" />
              <span>Display Scaling & Zoom</span>
            </h2>
            <span className="text-xs font-mono font-bold text-cyan-600 dark:text-cyan-400">
              {Math.round(zoomLevel * 100)}%
            </span>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Adjust the UI scaling to fit your display resolution. Keyboard shortcuts <code className="text-cyan-600 dark:text-cyan-400 font-mono">Ctrl + Plus</code>, <code className="text-cyan-600 dark:text-cyan-400 font-mono">Ctrl + Minus</code>, and <code className="text-cyan-600 dark:text-cyan-400 font-mono">Ctrl + 0</code> work globally.
          </p>

          <div className="flex items-center space-x-2 pt-1">
            <button
              type="button"
              onClick={() => handleZoomChange(-0.05)}
              className="flex-1 py-2 px-3 rounded-xl bg-slate-100 dark:bg-[#0C121D] hover:bg-slate-200 dark:hover:bg-white/[0.08] text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-white/[0.08] text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors"
            >
              <ZoomOut className="w-3.5 h-3.5" />
              <span>Zoom Out</span>
            </button>

            <button
              type="button"
              onClick={handleResetZoom}
              className="py-2 px-3 rounded-xl bg-slate-100 dark:bg-[#0C121D] hover:bg-slate-200 dark:hover:bg-white/[0.08] text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-white/[0.08] text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors"
              title="Reset Zoom to 100%"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>100%</span>
            </button>

            <button
              type="button"
              onClick={() => handleZoomChange(0.05)}
              className="flex-1 py-2 px-3 rounded-xl bg-slate-100 dark:bg-[#0C121D] hover:bg-slate-200 dark:hover:bg-white/[0.08] text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-white/[0.08] text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors"
            >
              <ZoomIn className="w-3.5 h-3.5" />
              <span>Zoom In</span>
            </button>
          </div>
        </div>

        {/* Security & Data Protection Rules (Custom Switches) */}
        <div className="surface-card rounded-2xl p-6 space-y-4">
          <h2 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center space-x-2">
            <Lock className="w-4 h-4 text-cyan-500 dark:text-cyan-400 stroke-[2]" />
            <span>Security & Data Protection</span>
          </h2>

          <div className="space-y-4">
            <CustomSwitch
              checked={warnSensitive}
              onChange={setWarnSensitive}
              label="Credential & Secret Detection"
              description="Automatically detects .env, id_rsa, *.pem, and API credentials with amber alert badges."
            />

            <CustomSwitch
              checked={smartSkipNodeModules}
              onChange={setSmartSkipNodeModules}
              label="Smart Dependency Pruning"
              description="Exclude auto-regenerable build artifacts (node_modules, target, .cache) to prevent archive bloat."
            />
          </div>
        </div>

        {/* Default Exclusion Directory Presets */}
        <div className="surface-card rounded-2xl p-6 space-y-3">
          <h2 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center space-x-2">
            <FolderMinus className="w-4 h-4 text-cyan-500 dark:text-cyan-400 stroke-[2]" />
            <span>Default Exclusion Presets</span>
          </h2>

          <div className="flex flex-wrap gap-2 pt-1">
            {defaultIgnorePatterns.map((pat) => (
              <span
                key={pat}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-black/40 border border-slate-300 dark:border-white/[0.08] text-xs font-mono text-slate-700 dark:text-slate-300"
              >
                {pat}
              </span>
            ))}
          </div>
        </div>

        {/* About REPACK Product Showcase (Featuring Protected Official Logo & Full Product Dossier) */}
        <div className="surface-card rounded-2xl p-6 lg:p-7 space-y-6 lg:col-span-2 select-none border border-cyan-500/20 dark:border-cyan-500/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.3)]">
          {/* Top Brand Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/[0.08]">
            <div className="flex items-center space-x-4">
              <div className="relative group">
                <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 opacity-40 blur-md group-hover:opacity-60 transition duration-500 pointer-events-none" />
                <img
                  src="./logo.png"
                  alt="REPACK Logo"
                  draggable={false}
                  onDragStart={(e) => e.preventDefault()}
                  onContextMenu={(e) => e.preventDefault()}
                  data-protected-logo="true"
                  className="relative w-14 h-14 object-contain select-none pointer-events-none drop-shadow-[0_4px_16px_rgba(6,182,212,0.6)]"
                />
              </div>
              <div>
                <div className="flex items-center space-x-2.5">
                  <h3 className="font-extrabold text-slate-900 dark:text-white text-xl tracking-tight">REPACK</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase bg-cyan-500/10 dark:bg-cyan-400/10 border border-cyan-500/30 dark:border-cyan-400/20 text-cyan-700 dark:text-cyan-300">
                    v1.4.0 Production
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase bg-emerald-500/10 dark:bg-emerald-400/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
                    Zero-Crash Core
                  </span>
                </div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                  Pack Once. Restore Anywhere. Autonomous Environment Engine.
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => {
                  const api = (window as any).repackApi;
                  if (api?.openExternal) {
                    api.openExternal('https://github.com/enzoceon/repack');
                  } else {
                    window.open('https://github.com/enzoceon/repack', '_blank');
                  }
                }}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-white/10 transition-colors shadow-sm"
              >
                <Code2 className="w-3.5 h-3.5 text-cyan-500" />
                <span>GitHub</span>
                <ExternalLink className="w-3 h-3 opacity-60" />
              </button>

              <button
                type="button"
                onClick={() => {
                  const api = (window as any).repackApi;
                  if (api?.openExternal) {
                    api.openExternal('https://paypal.me/enzoceon');
                  } else {
                    window.open('https://paypal.me/enzoceon', '_blank');
                  }
                }}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white shadow-sm hover:shadow-cyan-500/20 transition-all"
              >
                <Heart className="w-3.5 h-3.5 fill-current text-white/90" />
                <span>Donate</span>
              </button>
            </div>
          </div>

          {/* Deep Architectural Narrative */}
          <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            <p>
              <strong className="text-slate-900 dark:text-white font-semibold">REPACK</strong> is a production-grade, native Windows workstation environment preservation engine designed specifically for software engineers, DevOps architects, and technical power users. It eliminates the friction of computer migration and disaster recovery by snapshotting your active system configuration, repositories, toolchains, and preferences into a single deterministic, self-documenting ZIP archive.
            </p>
            <p>
              Unlike legacy backup utilities that treat your files as indiscriminate raw bytes—causing catastrophic multi-gigabyte bloat from <code className="px-1 py-0.5 rounded bg-slate-100 dark:bg-black/30 font-mono text-[11px] text-cyan-600 dark:text-cyan-400">node_modules</code> and cache folders, stripping absolute paths, or leaving confidential credentials unprotected—REPACK performs non-destructive environment indexing, skips disposable build artifacts, detects sensitive secrets, and embeds an authoritative autonomous AI reconstruction protocol.
            </p>
          </div>

          {/* 6 Core Architectural Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.06] space-y-1.5">
              <div className="flex items-center space-x-2 text-cyan-600 dark:text-cyan-400">
                <ShieldCheck className="w-4 h-4 stroke-[2]" />
                <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200">Zero-Crash Discovery</h4>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                Iterative queue-based BFS traversal engine with circular junction and symlink cycle detection, hardened against deep Windows file systems.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.06] space-y-1.5">
              <div className="flex items-center space-x-2 text-amber-500 dark:text-amber-400">
                <Shield className="w-4 h-4 stroke-[2]" />
                <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200">Secret Shield Heuristics</h4>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                Pattern recognition for <code className="text-[10px]">.env</code>, SSH keys (<code className="text-[10px]">id_rsa</code>, <code className="text-[10px]">*.pem</code>), and cloud credentials with visual amber safety badges.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.06] space-y-1.5">
              <div className="flex items-center space-x-2 text-blue-500 dark:text-blue-400">
                <Zap className="w-4 h-4 stroke-[2]" />
                <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200">Zero-Memory Streaming</h4>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                Constant-RAM streaming deflate compression engine with real-time in-flight SHA-256 cryptographic verification for flawless archives.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.06] space-y-1.5">
              <div className="flex items-center space-x-2 text-purple-500 dark:text-purple-400">
                <Sparkles className="w-4 h-4 stroke-[2]" />
                <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200">Autonomous LLM Directives</h4>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                Embeds <code className="text-[10px]">RESTORE_MANIFEST.json</code> and <code className="text-[10px]">AI_RESTORE_PROMPT.md</code> so ChatGPT, Claude, and Gemini can rebuild workspaces hands-free.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.06] space-y-1.5">
              <div className="flex items-center space-x-2 text-emerald-500 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4 stroke-[2]" />
                <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200">Restoration Studio</h4>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                Multi-drive path remapping, user-profile path normalization, file conflict protection, and visual tree verification before unpacking.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.06] space-y-1.5">
              <div className="flex items-center space-x-2 text-cyan-500 dark:text-cyan-400">
                <Laptop className="w-4 h-4 stroke-[2]" />
                <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200">Native Windows Shell</h4>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                Frameless titlebar with native Windows controls, dual-theme engine (Glass Dark & Polar Light), and zoom control mapped strictly to Ctrl+/Ctrl-.
              </p>
            </div>
          </div>

          {/* Technical Specifications & Creator Signature */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-white/[0.08] text-[11px] text-slate-500 dark:text-slate-400 font-mono">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <span className="flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>Version: 1.4.0 (Latest Stable)</span>
              </span>
              <span>Platform: Windows 10/11 x64</span>
              <span>Engine: Electron 33 + TypeScript 5.7</span>
              <span>Telemetry: 0% (100% Offline & Private)</span>
            </div>

            <div className="flex items-center space-x-2 text-slate-600 dark:text-slate-300 font-sans text-xs">
              <span>Maintained with excellence by</span>
              <button
                type="button"
                onClick={() => {
                  const api = (window as any).repackApi;
                  if (api?.openExternal) {
                    api.openExternal('https://github.com/enzoceon');
                  } else {
                    window.open('https://github.com/enzoceon', '_blank');
                  }
                }}
                className="font-bold text-cyan-600 dark:text-cyan-400 hover:underline transition-colors"
              >
                enzoceon
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
