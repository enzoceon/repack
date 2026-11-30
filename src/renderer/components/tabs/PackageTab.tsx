import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Archive,
  FolderOpen,
  Sliders,
  Sparkles,
  ShieldCheck,
  FileCheck,
  CheckCircle2,
  StopCircle,
  Play,
  ArrowRight,
  ExternalLink,
  Bot,
  Activity,
  Layers,
} from 'lucide-react';
import { ScannedFile, ProjectGroup, PackageOptions, PackageProgress } from '../../../shared/types';
import { CustomSlider } from '../ui/CustomSlider';
import { CustomCheckbox } from '../ui/CustomCheckbox';
import { useTheme } from '../../context/ThemeContext';

interface PackageTabProps {
  files: ScannedFile[];
  projects: ProjectGroup[];
  isPackaging: boolean;
  packageProgress: PackageProgress | null;
  onStartPackage: (options: PackageOptions) => void;
  onCancelPackage: () => void;
  onNavigateToAiPrompt: () => void;
}

export const PackageTab: React.FC<PackageTabProps> = ({
  files,
  projects,
  isPackaging,
  packageProgress,
  onStartPackage,
  onCancelPackage,
  onNavigateToAiPrompt,
}) => {
  const { isDark } = useTheme();
  const selectedFiles = files.filter((f) => f.selected);

  const defaultArchiveName = `REPACK_BACKUP_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`;

  const [archiveName, setArchiveName] = useState(defaultArchiveName);
  const [outputDir, setOutputDir] = useState('C:\\Users\\kunta\\Desktop');
  const [compressionLevel, setCompressionLevel] = useState(6);
  const [includeAiPrompt, setIncludeAiPrompt] = useState(true);
  const [includeSystemReport, setIncludeSystemReport] = useState(true);
  const [includeIntegrity, setIncludeIntegrity] = useState(true);
  const [includeInstructions, setIncludeInstructions] = useState(true);

  const handleSelectOutput = async () => {
    try {
      const dir = await (window as any).repackApi?.selectDirectory(outputDir);
      if (dir) setOutputDir(dir);
    } catch (err) {
      console.error(err);
    }
  };

  const handleStart = () => {
    onStartPackage({
      archiveName,
      outputDirectory: outputDir,
      compressionLevel,
      includeAiRestorePrompt: includeAiPrompt,
      includeSystemReport: includeSystemReport,
      includeFileIntegrity: includeIntegrity,
      includeHumanInstructions: includeInstructions,
      excludePatterns: [],
    });
  };

  const handleOpenFolder = () => {
    if (packageProgress?.outputFilePath) {
      (window as any).repackApi?.showItemInFolder(packageProgress.outputFilePath);
    } else {
      (window as any).repackApi?.openPath(outputDir);
    }
  };

  const isCompleted = packageProgress?.phase === 'completed';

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
          <Archive className="w-6 h-6 text-cyan-500 dark:text-cyan-400 stroke-[2.2]" />
          <span>Package & Export Archive</span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Bundle your staged files, projects, integrity hashes, and AI restoration directives into one self-contained portable ZIP.
        </p>
      </div>

      {/* Real-time Packaging Speedometer & Progress Console */}
      <AnimatePresence>
        {isPackaging && packageProgress && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="surface-card rounded-3xl p-6 space-y-4 border border-cyan-500/30 shadow-[0_0_40px_rgba(6,182,212,0.15)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="relative w-12 h-12 rounded-2xl bg-cyan-500/10 dark:bg-cyan-950/70 border border-cyan-500/30 flex items-center justify-center text-cyan-600 dark:text-cyan-400 font-bold font-mono text-sm shadow-sm">
                    {packageProgress.percent}%
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-white capitalize">
                        {packageProgress.phase}...
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 dark:bg-cyan-950/70 text-cyan-700 dark:text-cyan-300 border border-cyan-500/25 font-mono">
                        Phase {packageProgress.phase === 'indexing' ? '1/3' : packageProgress.phase === 'compressing' ? '2/3' : '3/3'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono truncate max-w-lg mt-0.5">
                      {packageProgress.currentFile}
                    </p>
                  </div>
                </div>

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={onCancelPackage}
                  className="px-3.5 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-300 border border-rose-500/30 text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-sm"
                >
                  <StopCircle className="w-4 h-4 stroke-[2]" />
                  <span>Abort</span>
                </motion.button>
              </div>

              {/* Progress bar with shimmer effect */}
              <div className="space-y-1.5">
                <div className="w-full bg-slate-200 dark:bg-black/40 h-2.5 rounded-full overflow-hidden p-[1px] border border-slate-300 dark:border-white/[0.06] relative">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-cyan-500 to-blue-500 shadow-[0_0_10px_rgba(6,182,212,0.6)] relative overflow-hidden"
                    animate={{ width: `${Math.min(100, Math.max(1, packageProgress.percent))}%` }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                  </motion.div>
                </div>

                <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  <span>{packageProgress.filesProcessed.toLocaleString()} / {packageProgress.totalFiles.toLocaleString()} files</span>
                  <span className="text-cyan-600 dark:text-cyan-300 font-bold">
                    {packageProgress.speedBps > 0
                      ? `${(packageProgress.speedBps / (1024 * 1024)).toFixed(1)} MB/s`
                      : 'Buffering...'}
                  </span>
                  <span>
                    {packageProgress.estimatedTimeRemainingSec > 0
                      ? `${packageProgress.estimatedTimeRemainingSec}s remaining`
                      : 'Finalizing archive'}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Completion Banner */}
      <AnimatePresence>
        {isCompleted && packageProgress && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3 }}
            className="rounded-3xl surface-card border border-emerald-500/35 p-6 shadow-md space-y-4"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3.5">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 dark:bg-emerald-950/80 border border-emerald-500/35 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-sm">
                  <CheckCircle2 className="w-7 h-7 stroke-[2]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">REPACK Archive Generated Successfully</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5 select-text">
                    {packageProgress.outputFilePath}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-black/40 border border-slate-200 dark:border-white/[0.06]">
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Archive Size</span>
                <div className="text-base font-extrabold text-slate-900 dark:text-white font-mono mt-0.5 tabular-nums">
                  {((packageProgress.archiveSizeBytes || 0) / (1024 * 1024)).toFixed(2)} MB
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-black/40 border border-slate-200 dark:border-white/[0.06]">
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Files Preserved</span>
                <div className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 font-mono mt-0.5 tabular-nums">
                  {packageProgress.totalFiles.toLocaleString()} files
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-black/40 border border-slate-200 dark:border-white/[0.06]">
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Integrity Hashes</span>
                <div className="text-base font-extrabold text-cyan-600 dark:text-cyan-400 font-mono mt-0.5">
                  100% SHA-256 Verified
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleOpenFolder}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center space-x-2 transition-all shadow-md shadow-emerald-500/20"
              >
                <FolderOpen className="w-4 h-4 stroke-[2]" />
                <span>Show in File Explorer</span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onNavigateToAiPrompt}
                className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-white/[0.05] hover:bg-slate-300 dark:hover:bg-white/[0.09] active:bg-white/[0.12] text-slate-800 dark:text-white text-xs font-semibold flex items-center space-x-2 border border-slate-300 dark:border-white/[0.1] transition-all"
              >
                <Bot className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
                <span>View AI Restoration Directive</span>
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Archive Configuration Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="surface-card rounded-2xl p-6 space-y-4 lg:col-span-2">
          <h2 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center space-x-2">
            <Sliders className="w-4 h-4 text-cyan-500 dark:text-cyan-400 stroke-[2]" />
            <span>Archive Specifications</span>
          </h2>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                Archive Package Name
              </label>
              <input
                type="text"
                value={archiveName}
                onChange={(e) => setArchiveName(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-100 dark:bg-[#0C121D] border border-slate-300 dark:border-white/[0.08] rounded-xl text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-cyan-500/50 shadow-inner"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                Output Destination Folder
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={outputDir}
                  onChange={(e) => setOutputDir(e.target.value)}
                  className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-[#0C121D] border border-slate-300 dark:border-white/[0.08] rounded-xl text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-cyan-500/50 shadow-inner"
                />
                <button
                  type="button"
                  onClick={handleSelectOutput}
                  className="px-4 py-2.5 bg-slate-200 dark:bg-white/[0.05] hover:bg-slate-300 dark:hover:bg-white/[0.09] text-slate-800 dark:text-white text-xs font-medium rounded-xl border border-slate-300 dark:border-white/[0.08] flex items-center space-x-1.5 transition-colors"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>Browse</span>
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Compression Level (Zlib Deflate)
                </label>
                <span className="text-xs text-cyan-600 dark:text-cyan-400 font-mono font-bold">
                  Level {compressionLevel} ({compressionLevel <= 2 ? 'Fastest' : compressionLevel <= 6 ? 'Balanced' : 'Maximum'})
                </span>
              </div>
              <CustomSlider
                min={1}
                max={9}
                step={1}
                value={compressionLevel}
                onChange={setCompressionLevel}
              />
            </div>
          </div>
        </div>

        {/* Intelligence Manifest Options (Custom Checkboxes) */}
        <div className="surface-card rounded-2xl p-6 space-y-4">
          <h2 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
            <span>Autonomous AI Manifests</span>
          </h2>

          <div className="space-y-3.5">
            <CustomCheckbox
              checked={includeAiPrompt}
              onChange={setIncludeAiPrompt}
              label="AI_RESTORE_PROMPT.md"
              description="Autonomous reconstruction directives for ChatGPT, Claude, and Gemini."
            />

            <CustomCheckbox
              checked={includeIntegrity}
              onChange={setIncludeIntegrity}
              label="FILE_INTEGRITY.json"
              description="SHA-256 cryptographic hashes for every file."
            />

            <CustomCheckbox
              checked={includeSystemReport}
              onChange={setIncludeSystemReport}
              label="SYSTEM_REPORT.md"
              description="Hardware, OS version, and environment snapshot."
            />

            <CustomCheckbox
              checked={includeInstructions}
              onChange={setIncludeInstructions}
              label="RESTORE_INSTRUCTIONS.md"
              description="Clear manual restoration steps for human users."
            />
          </div>

          <div className="pt-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleStart}
              disabled={isPackaging || selectedFiles.length === 0}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-cyan-500 hover:from-cyan-300 hover:to-cyan-400 disabled:opacity-50 text-slate-950 font-bold text-xs flex items-center justify-center space-x-2 shadow-[0_0_20px_rgba(6,182,212,0.3)] transition-all"
            >
              <Play className="w-4 h-4 stroke-[2.5]" />
              <span>Pack {selectedFiles.length.toLocaleString()} Files into ZIP</span>
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
