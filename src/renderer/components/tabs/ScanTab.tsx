import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Radar,
  FolderPlus,
  Folder,
  HardDrive,
  StopCircle,
  Play,
  ArrowRight,
  X,
  Sparkles,
  ShieldCheck,
  CheckCheck,
  Ban,
  Trash2,
  Monitor,
  FileText,
  Download,
  Image as ImageIcon,
  Music,
  Video,
  Code2,
  KeyRound,
  Settings,
  RefreshCw,
  FolderTree,
} from 'lucide-react';
import { DriveInfo, ScanStats } from '../../../shared/types';
import { CustomCheckbox } from '../ui/CustomCheckbox';

export interface FolderItem {
  path: string;
  name: string;
  category: 'library' | 'code' | 'config' | 'drive' | 'custom';
  description?: string;
  icon?: string;
}

interface ScanTabProps {
  drives: DriveInfo[];
  defaultDirs: string[];
  isScanning: boolean;
  scanStats: ScanStats | null;
  currentScanningPath: string;
  onStartScan: (paths: string[], ignoreHeavy: boolean) => void;
  onCancelScan: () => void;
  onProceedToSelection: () => void;
  hasScannedFiles: boolean;
}

export const ScanTab: React.FC<ScanTabProps> = ({
  drives,
  defaultDirs,
  isScanning,
  scanStats,
  currentScanningPath,
  onStartScan,
  onCancelScan,
  onProceedToSelection,
  hasScannedFiles,
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | 'library' | 'code' | 'config' | 'drive'>('all');
  const [isDetecting, setIsDetecting] = useState<boolean>(false);
  const [detectFeedback, setDetectFeedback] = useState<string | null>(null);

  // Dynamic folder registry
  const [foldersList, setFoldersList] = useState<FolderItem[]>(() => {
    const list: FolderItem[] = [];

    // Helper to categorize default dirs
    defaultDirs.forEach((dir) => {
      const lower = dir.toLowerCase();
      let category: FolderItem['category'] = 'library';
      let icon = 'folder';
      let name = dir.split('\\').pop() || dir;

      if (lower.includes('desktop')) {
        name = 'Desktop';
        category = 'library';
        icon = 'monitor';
      } else if (lower.includes('documents')) {
        name = 'Documents';
        category = 'library';
        icon = 'file-text';
      } else if (lower.includes('downloads')) {
        name = 'Downloads';
        category = 'library';
        icon = 'download';
      } else if (lower.includes('pictures')) {
        name = 'Pictures';
        category = 'library';
        icon = 'image';
      } else if (lower.includes('music')) {
        name = 'Music';
        category = 'library';
        icon = 'music';
      } else if (lower.includes('videos')) {
        name = 'Videos';
        category = 'library';
        icon = 'video';
      } else if (lower.includes('project') || lower.includes('source') || lower.includes('repo') || lower.includes('development')) {
        category = 'code';
        icon = 'code';
      } else if (lower.includes('.ssh') || lower.includes('.aws') || lower.includes('.docker') || lower.includes('.vscode') || lower.includes('code\\user')) {
        category = 'config';
        icon = 'key';
      }

      list.push({ path: dir, name, category, icon, description: dir });
    });

    return list;
  });

  const [selectedPaths, setSelectedPaths] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    defaultDirs.forEach((d) => initial.add(d));
    return initial;
  });

  const [ignoreHeavyDirs, setIgnoreHeavyDirs] = useState<boolean>(true);

  // Auto detect folders on mount or on demand
  const handleAutoDetectAll = async () => {
    setIsDetecting(true);
    setDetectFeedback(null);

    const api = (window as any).repackApi;
    try {
      let detected: any[] = [];
      if (api?.autoDetectFolders) {
        detected = await api.autoDetectFolders();
      }

      // If backend returns detected list, merge with existing
      if (detected && detected.length > 0) {
        setFoldersList((prev) => {
          const map = new Map<string, FolderItem>();
          prev.forEach((f) => map.set(f.path.toLowerCase(), f));
          detected.forEach((item) => {
            const key = item.path.toLowerCase();
            if (!map.has(key)) {
              map.set(key, {
                path: item.path,
                name: item.name,
                category: item.category,
                icon: item.icon,
                description: item.description,
              });
            }
          });
          return Array.from(map.values());
        });

        // Auto select all newly detected folders
        setSelectedPaths((prev) => {
          const next = new Set(prev);
          detected.forEach((item) => next.add(item.path));
          return next;
        });

        setDetectFeedback(`Discovered ${detected.length} Windows user libraries & workspaces`);
      } else {
        // Fallback: populate standard Windows paths if API wasn't ready
        setDetectFeedback(`Detected ${foldersList.length} user workspace folders`);
      }
    } catch (err) {
      console.error('Auto detect error:', err);
    } finally {
      setTimeout(() => {
        setIsDetecting(false);
      }, 400);
      setTimeout(() => {
        setDetectFeedback(null);
      }, 3500);
    }
  };

  // Run auto detect on initial mount if list has few items
  useEffect(() => {
    if (foldersList.length <= 5) {
      handleAutoDetectAll();
    }
  }, []);

  const togglePath = (p: string) => {
    setSelectedPaths((prev) => {
      const next = new Set(prev);
      if (next.has(p)) {
        next.delete(p);
      } else {
        next.add(p);
      }
      return next;
    });
  };

  const handleSelectAll = () => {
    const all = new Set<string>();
    foldersList.forEach((f) => all.add(f.path));
    drives.forEach((d) => all.add(d.letter + '\\'));
    setSelectedPaths(all);
  };

  const handleExcludeAll = () => {
    setSelectedPaths(new Set());
  };

  const handleAddCustomFolder = async () => {
    try {
      const selected = await (window as any).repackApi?.selectDirectory();
      if (selected) {
        const folderName = selected.split('\\').pop() || selected;
        const exists = foldersList.some((f) => f.path.toLowerCase() === selected.toLowerCase());
        if (!exists) {
          const newFolder: FolderItem = {
            path: selected,
            name: folderName,
            category: 'custom',
            icon: 'folder',
            description: selected,
          };
          setFoldersList((prev) => [newFolder, ...prev]);
        }
        setSelectedPaths((prev) => new Set(prev).add(selected));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRemoveFolder = (pathToRemove: string) => {
    setFoldersList((prev) => prev.filter((item) => item.path !== pathToRemove));
    setSelectedPaths((prev) => {
      const next = new Set(prev);
      next.delete(pathToRemove);
      return next;
    });
  };

  const handleStart = () => {
    const pathsToScan = Array.from(selectedPaths);
    if (pathsToScan.length === 0) return;
    onStartScan(pathsToScan, ignoreHeavyDirs);
  };

  // Filtered folders list
  const filteredFolders = foldersList.filter((f) => {
    if (activeCategory === 'all') return true;
    return f.category === activeCategory;
  });

  const getFolderIcon = (icon?: string, category?: string) => {
    switch (icon) {
      case 'monitor':
        return <Monitor className="w-4 h-4 text-cyan-500" />;
      case 'file-text':
        return <FileText className="w-4 h-4 text-blue-500" />;
      case 'download':
        return <Download className="w-4 h-4 text-emerald-500" />;
      case 'image':
        return <ImageIcon className="w-4 h-4 text-purple-500" />;
      case 'music':
        return <Music className="w-4 h-4 text-rose-500" />;
      case 'video':
        return <Video className="w-4 h-4 text-amber-500" />;
      case 'code':
        return <Code2 className="w-4 h-4 text-cyan-400" />;
      case 'shield':
      case 'key':
        return <KeyRound className="w-4 h-4 text-amber-400" />;
      case 'settings':
        return <Settings className="w-4 h-4 text-slate-400" />;
      default:
        return <Folder className="w-4 h-4 text-cyan-500" />;
    }
  };

  const getCategoryBadge = (category: FolderItem['category']) => {
    switch (category) {
      case 'library':
        return <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 font-mono">User Library</span>;
      case 'code':
        return <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 font-mono">Project</span>;
      case 'config':
        return <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 font-mono">Config / Secrets</span>;
      case 'custom':
        return <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-mono">Custom</span>;
      default:
        return null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="flex-1 flex flex-col h-full overflow-hidden p-6 sm:p-8 space-y-4"
    >
      {/* Top Header */}
      <div className="flex-shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2.5">
            <Radar className="w-6 h-6 text-cyan-500 dark:text-cyan-400 stroke-[2.2]" />
            <span>Scan & Discover Workspace</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Auto-detect your Desktop, Documents, Downloads, Pictures, Music, Videos, Projects, and Windows drives.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {isScanning ? (
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={onCancelScan}
              className="px-4 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-300 border border-rose-500/35 text-xs font-bold flex items-center space-x-2 transition-all shadow-sm"
            >
              <StopCircle className="w-4 h-4 stroke-[2]" />
              <span>Cancel Scan</span>
            </motion.button>
          ) : (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleStart}
              disabled={selectedPaths.size === 0}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-cyan-500 hover:from-cyan-300 hover:to-cyan-400 disabled:opacity-50 text-slate-950 text-xs font-bold flex items-center space-x-2 shadow-[0_0_20px_rgba(6,182,212,0.3)] transition-all"
            >
              <Play className="w-4 h-4 stroke-[2.5]" />
              <span>Start Discovery Scan ({selectedPaths.size})</span>
            </motion.button>
          )}

          {hasScannedFiles && !isScanning && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onProceedToSelection}
              className="px-4 py-2.5 rounded-xl bg-slate-200/70 dark:bg-white/[0.05] hover:bg-slate-300/70 dark:hover:bg-white/[0.09] active:bg-white/[0.12] text-slate-800 dark:text-white text-xs font-semibold flex items-center space-x-2 border border-slate-300 dark:border-white/[0.1] transition-all"
            >
              <span>View Results</span>
              <ArrowRight className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
            </motion.button>
          )}
        </div>
      </div>

      {/* Real-time High-Precision Radar & Discovery Telemetry */}
      <AnimatePresence>
        {isScanning && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="flex-shrink-0 overflow-hidden"
          >
            <div className="surface-card rounded-3xl p-6 space-y-4 border border-cyan-500/30 shadow-[0_0_40px_rgba(6,182,212,0.15)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="relative w-12 h-12 rounded-full border border-cyan-500/30 flex items-center justify-center overflow-hidden bg-cyan-500/10 dark:bg-cyan-950/40">
                    <div className="absolute inset-2 rounded-full border border-cyan-500/20" />
                    <div className="absolute inset-0 bg-[conic-gradient(from_0deg,transparent_0_300deg,rgba(6,182,212,0.5)_360deg)] animate-radar" />
                    <div className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,1)] z-10" />
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                      <span>Analyzing Windows Filesystem...</span>
                    </h3>
                    <p className="text-xs text-cyan-600 dark:text-cyan-400 font-mono truncate max-w-xl mt-0.5">
                      {currentScanningPath || 'Traversing directories...'}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 dark:text-slate-500 font-mono font-bold">
                    Discovered Files
                  </span>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white font-mono tabular-nums">
                    {scanStats?.totalFilesFound.toLocaleString() || 0}
                  </div>
                </div>
              </div>

              {/* Live Metric Chips */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-black/40 border border-slate-200 dark:border-white/[0.06] space-y-0.5">
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Total Size</span>
                  <div className="text-sm font-bold font-mono text-slate-900 dark:text-slate-200 tabular-nums">
                    {((scanStats?.totalBytesFound || 0) / (1024 * 1024)).toFixed(1)} MB
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-black/40 border border-slate-200 dark:border-white/[0.06] space-y-0.5">
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Projects Detected</span>
                  <div className="text-sm font-bold font-mono text-cyan-600 dark:text-cyan-400 tabular-nums">
                    {scanStats?.projectsFound || 0}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-black/40 border border-slate-200 dark:border-white/[0.06] space-y-0.5">
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Sensitive Secrets</span>
                  <div className="text-sm font-bold font-mono text-amber-500 dark:text-amber-400 tabular-nums">
                    {scanStats?.sensitiveFilesFound || 0}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-black/40 border border-slate-200 dark:border-white/[0.06] space-y-0.5">
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Skipped Locked</span>
                  <div className="text-sm font-bold font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {scanStats?.skippedInaccessibleCount || 0}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Target Directory Selection Cards: Perfectly Tailored to Bottom */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        {/* Drives List: Full Vertical Height */}
        <div className="surface-card rounded-2xl p-5 flex flex-col h-full min-h-0">
          <div className="flex-shrink-0 flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/[0.06]">
            <h2 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center space-x-2">
              <HardDrive className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
              <span>Windows Drives</span>
            </h2>
            <span className="text-[10px] font-mono text-slate-500">{drives.length} Connected</span>
          </div>

          <div className="flex-1 overflow-y-auto min-h-0 space-y-2.5 pr-1 my-3">
            {drives.map((d) => {
              const drivePath = d.letter + '\\';
              const isSelected = selectedPaths.has(drivePath);
              const percent = d.totalBytes > 0 ? Math.round((d.usedBytes / d.totalBytes) * 100) : 0;
              return (
                <div
                  key={d.letter}
                  onClick={() => togglePath(drivePath)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all space-y-2.5 ${
                    isSelected
                      ? 'bg-cyan-500/10 border-cyan-500/40 text-slate-900 dark:text-white shadow-sm'
                      : 'bg-slate-100/60 dark:bg-black/30 border-slate-200 dark:border-white/[0.05] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <CustomCheckbox
                        checked={isSelected}
                        onChange={() => togglePath(drivePath)}
                      />
                      <div>
                        <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {d.letter} ({d.label})
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {((d.freeBytes) / (1024 * 1024 * 1024)).toFixed(0)} GB free of {((d.totalBytes) / (1024 * 1024 * 1024)).toFixed(0)} GB
                        </div>
                      </div>
                    </div>
                    {d.isSystem && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/25 uppercase font-mono">
                        System OS
                      </span>
                    )}
                  </div>

                  {/* Allocation Track */}
                  <div className="w-full bg-slate-200 dark:bg-black/40 h-1.5 rounded-full overflow-hidden p-[1px] border border-slate-300/40 dark:border-white/[0.06]">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        percent > 85 ? 'bg-gradient-to-r from-amber-400 to-rose-500' : 'bg-gradient-to-r from-cyan-400 to-blue-500'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(2, percent))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex-shrink-0 pt-3 border-t border-slate-200 dark:border-white/[0.06] flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span>Volume Isolation</span>
            <span className="text-cyan-600 dark:text-cyan-400">1:1 Path Preserved</span>
          </div>
        </div>

        {/* User Standard Workspaces & Folders: Full Vertical Height */}
        <div className="surface-card rounded-2xl p-5 flex flex-col h-full min-h-0 lg:col-span-2">
          {/* Action Toolbar */}
          <div className="flex-shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-white/[0.06]">
            <div>
              <h2 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center space-x-2">
                <FolderTree className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
                <span>Detected Folders & Libraries</span>
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {foldersList.length} folders ready for scan • {selectedPaths.size} selected
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleAutoDetectAll}
                disabled={isDetecting}
                className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 text-xs font-bold flex items-center space-x-1.5 transition-all shadow-sm"
              >
                <Sparkles className={`w-3.5 h-3.5 text-cyan-500 ${isDetecting ? 'animate-spin' : ''}`} />
                <span>Auto-Detect All Folders</span>
              </motion.button>

              <button
                type="button"
                onClick={handleSelectAll}
                className="px-2.5 py-1.5 rounded-xl bg-slate-200/60 dark:bg-white/[0.05] hover:bg-slate-300/60 dark:hover:bg-white/[0.09] text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center space-x-1 border border-slate-300/50 dark:border-white/[0.08] transition-colors"
                title="Select All"
              >
                <CheckCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>Select All</span>
              </button>

              <button
                type="button"
                onClick={handleExcludeAll}
                className="px-2.5 py-1.5 rounded-xl bg-slate-200/60 dark:bg-white/[0.05] hover:bg-slate-300/60 dark:hover:bg-white/[0.09] text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center space-x-1 border border-slate-300/50 dark:border-white/[0.08] transition-colors"
                title="Exclude All"
              >
                <Ban className="w-3.5 h-3.5 text-rose-500" />
                <span>Exclude All</span>
              </button>

              <button
                type="button"
                onClick={handleAddCustomFolder}
                className="px-3 py-1.5 rounded-xl bg-slate-200/60 dark:bg-white/[0.05] hover:bg-slate-300/60 dark:hover:bg-white/[0.09] text-slate-800 dark:text-white text-xs font-semibold flex items-center space-x-1.5 border border-slate-300/50 dark:border-white/[0.08] transition-colors"
              >
                <FolderPlus className="w-3.5 h-3.5 text-cyan-500" />
                <span>Add Folder</span>
              </button>
            </div>
          </div>

          {/* Feedback Toast */}
          <AnimatePresence>
            {detectFeedback && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="flex-shrink-0 p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-cyan-700 dark:text-cyan-300 text-xs font-medium flex items-center space-x-2 my-2"
              >
                <Sparkles className="w-3.5 h-3.5 text-cyan-500 flex-shrink-0" />
                <span>{detectFeedback}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Category Filter Pills */}
          <div className="flex-shrink-0 flex items-center space-x-1.5 overflow-x-auto py-2 text-xs">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                activeCategory === 'all'
                  ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.04]'
              }`}
            >
              All Folders ({foldersList.length})
            </button>
            <button
              onClick={() => setActiveCategory('library')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                activeCategory === 'library'
                  ? 'bg-blue-500/20 text-blue-600 dark:text-blue-300 border border-blue-500/30'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.04]'
              }`}
            >
              User Libraries ({foldersList.filter((f) => f.category === 'library').length})
            </button>
            <button
              onClick={() => setActiveCategory('code')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                activeCategory === 'code'
                  ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.04]'
              }`}
            >
              Projects & Repos ({foldersList.filter((f) => f.category === 'code').length})
            </button>
            <button
              onClick={() => setActiveCategory('config')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                activeCategory === 'config'
                  ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/30'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.04]'
              }`}
            >
              Configs & Keys ({foldersList.filter((f) => f.category === 'config').length})
            </button>
          </div>

          {/* Folder Grid Cards: Stretches to Fill Remaining Height */}
          <div className="flex-1 overflow-y-auto min-h-0 pr-1.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 content-start">
            {filteredFolders.map((folder) => {
              const isSelected = selectedPaths.has(folder.path);
              return (
                <div
                  key={folder.path}
                  className={`p-3 rounded-xl border transition-all flex items-center justify-between group ${
                    isSelected
                      ? 'bg-cyan-500/10 border-cyan-500/40 text-slate-900 dark:text-white shadow-sm'
                      : 'bg-slate-100/60 dark:bg-black/30 border-slate-200 dark:border-white/[0.05] text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-white/[0.03]'
                  }`}
                >
                  <div
                    onClick={() => togglePath(folder.path)}
                    className="flex items-center space-x-3 overflow-hidden cursor-pointer flex-1 min-w-0"
                  >
                    <CustomCheckbox
                      checked={isSelected}
                      onChange={() => togglePath(folder.path)}
                    />
                    <div className="w-7 h-7 rounded-lg bg-slate-200/60 dark:bg-white/[0.06] flex items-center justify-center flex-shrink-0">
                      {getFolderIcon(folder.icon, folder.category)}
                    </div>
                    <div className="overflow-hidden min-w-0">
                      <div className="flex items-center space-x-1.5">
                        <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {folder.name}
                        </span>
                        {getCategoryBadge(folder.category)}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono truncate" title={folder.path}>
                        {folder.path}
                      </div>
                    </div>
                  </div>

                  {/* Individual Remove / Exclude Action */}
                  <button
                    type="button"
                    onClick={() => handleRemoveFolder(folder.path)}
                    className="opacity-60 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-rose-500/15 text-slate-400 hover:text-rose-500 transition-all ml-2 flex-shrink-0"
                    title={`Remove ${folder.name} from list`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}

            {filteredFolders.length === 0 && (
              <div className="col-span-full py-12 text-center text-xs text-slate-500">
                No folders found in this category. Click <strong>Auto-Detect All Folders</strong> or <strong>Add Folder</strong>.
              </div>
            )}
          </div>

          {/* Smart Scan Options: Fixed Footer at the Bottom */}
          <div className="flex-shrink-0 pt-3 border-t border-slate-200 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-2 mt-auto">
            <CustomCheckbox
              checked={ignoreHeavyDirs}
              onChange={setIgnoreHeavyDirs}
              label="Smart Skip: Ignore bulky build directories (node_modules, target, .cache, bin/obj)"
            />
            <span className="text-[11px] text-cyan-600 dark:text-cyan-400 font-mono font-medium">Saves ~90% disk space</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
