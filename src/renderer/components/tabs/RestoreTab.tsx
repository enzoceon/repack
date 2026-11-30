import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RefreshCw,
  FolderOpen,
  UploadCloud,
  FileCheck2,
  HardDrive,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  Play,
  StopCircle,
  FileText,
  User,
  Sliders,
  Sparkles,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import {
  RestoreManifest,
  FileIntegrityManifest,
  RestoreOptions,
  RestoreProgress,
  ConflictStrategy,
  RestorationReport,
} from '../../../shared/types';
import { CustomRadio } from '../ui/CustomRadio';
import { CustomCheckbox } from '../ui/CustomCheckbox';
import { CustomSelect } from '../ui/CustomSelect';
import { useTheme } from '../../context/ThemeContext';

interface RestoreTabProps {
  isRestoring: boolean;
  restoreProgress: RestoreProgress | null;
  onStartRestore: (options: RestoreOptions) => Promise<RestorationReport | void>;
  onCancelRestore: () => void;
}

export const RestoreTab: React.FC<RestoreTabProps> = ({
  isRestoring,
  restoreProgress,
  onStartRestore,
  onCancelRestore,
}) => {
  const { isDark } = useTheme();
  const [archivePath, setArchivePath] = useState('');
  const [manifest, setManifest] = useState<RestoreManifest | null>(null);
  const [integrity, setIntegrity] = useState<FileIntegrityManifest | null>(null);
  const [isInspecting, setIsInspecting] = useState(false);
  const [inspectError, setInspectError] = useState<string | null>(null);

  // Restore options state
  const [destinationMode, setDestinationMode] = useState<'original' | 'mapped' | 'custom'>('mapped');
  const [customDestinationRoot, setCustomDestinationRoot] = useState('C:\\Restored_REPACK');
  const [conflictStrategy, setConflictStrategy] = useState<ConflictStrategy>('skip');
  const [verifyIntegrity, setVerifyIntegrity] = useState(true);
  const [dryRun, setDryRun] = useState(false);
  const [driveMappings, setDriveMappings] = useState<Record<string, string>>({});
  const [userProfileMapping, setUserProfileMapping] = useState<{ originalUser: string; targetUser: string }>({
    originalUser: '',
    targetUser: 'kunta',
  });

  const [finalReport, setFinalReport] = useState<RestorationReport | null>(null);

  const conflictOptions = [
    { value: 'skip', label: 'Skip Existing (Safest)', description: 'Never overwrites files that already exist on disk' },
    { value: 'keep_newer', label: 'Keep Newer File', description: 'Overwrites only if backup file timestamp is newer' },
    { value: 'rename', label: 'Rename Restored Copy', description: 'Appends .repack_restored to prevent collisions' },
    { value: 'overwrite', label: 'Overwrite Destination', description: 'Force replaces destination files with backup' },
  ];

  const handleSelectArchive = async () => {
    try {
      const selected = await (window as any).repackApi?.selectArchiveFile();
      if (selected) {
        setArchivePath(selected);
        inspectSelectedArchive(selected);
      }
    } catch (err: any) {
      setInspectError(err.message);
    }
  };

  const inspectSelectedArchive = async (filePath: string) => {
    setIsInspecting(true);
    setInspectError(null);
    setManifest(null);
    try {
      const result = await (window as any).repackApi?.inspectArchive(filePath);
      if (result && result.manifest) {
        setManifest(result.manifest);
        setIntegrity(result.integrity || null);

        if (result.manifest.sourceSystem?.username) {
          setUserProfileMapping({
            originalUser: result.manifest.sourceSystem.username,
            targetUser: 'kunta',
          });
        }

        const initialDrives: Record<string, string> = {};
        result.manifest.drivesSummary?.forEach((d: any) => {
          initialDrives[d.driveLetter] = d.driveLetter;
        });
        setDriveMappings(initialDrives);
      }
    } catch (err: any) {
      setInspectError(err.message || 'Failed to inspect REPACK archive');
    } finally {
      setIsInspecting(false);
    }
  };

  const handleStartRestore = async () => {
    if (!archivePath || !manifest) return;
    const report = await onStartRestore({
      archivePath,
      destinationMode,
      customDestinationRoot,
      driveMappings,
      userProfileMapping,
      conflictStrategy,
      verifyIntegrityBeforeRestore: verifyIntegrity,
      dryRun,
    });
    if (report) {
      setFinalReport(report as RestorationReport);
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
          <RefreshCw className="w-6 h-6 text-cyan-500 dark:text-cyan-400 stroke-[2.2]" />
          <span>Intelligent Restore Studio</span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Safely reconstruct your original directory hierarchy, map new drives/users, and verify cryptographic hashes.
        </p>
      </div>

      {/* Select Archive Card */}
      <div className="surface-card rounded-2xl p-6 space-y-4">
        <h2 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center space-x-2">
          <UploadCloud className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
          <span>Select REPACK Backup Archive</span>
        </h2>

        <div className="flex items-center space-x-3">
          <input
            type="text"
            placeholder="Select a .zip backup archive..."
            value={archivePath}
            onChange={(e) => setArchivePath(e.target.value)}
            className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-[#0C121D] border border-slate-300 dark:border-white/[0.08] rounded-xl text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-cyan-500/50 shadow-inner"
          />
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSelectArchive}
            className="px-5 py-2.5 bg-gradient-to-r from-cyan-400 to-cyan-500 hover:from-cyan-300 hover:to-cyan-400 text-slate-950 text-xs font-bold rounded-xl flex items-center space-x-2 transition-all shadow-[0_0_20px_rgba(6,182,212,0.25)]"
          >
            <FolderOpen className="w-4 h-4 stroke-[2]" />
            <span>Browse Archive</span>
          </motion.button>
        </div>

        {inspectError && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-rose-500 flex-shrink-0" />
            <span>{inspectError}</span>
          </div>
        )}
      </div>

      {/* Manifest Inspection Overview */}
      <AnimatePresence>
        {manifest && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="surface-card rounded-2xl p-6 space-y-5 border border-cyan-500/30 shadow-[0_0_40px_rgba(6,182,212,0.12)]"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3.5">
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 dark:bg-cyan-950/70 border border-cyan-500/30 flex items-center justify-center text-cyan-600 dark:text-cyan-400 shadow-sm">
                  <FileCheck2 className="w-6 h-6 stroke-[2]" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{manifest.archiveTitle}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                    Backup ID: {manifest.backupId} | Created: {new Date(manifest.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>

              <span className="text-xs font-mono px-3 py-1 rounded-full bg-cyan-500/10 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 border border-cyan-500/25">
                Verified Manifest v{manifest.manifestVersion}
              </span>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-black/40 border border-slate-200 dark:border-white/[0.06] space-y-0.5">
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Total Files</span>
                <div className="text-sm font-bold font-mono text-slate-900 dark:text-white tabular-nums">
                  {manifest.archiveStructure.totalFiles.toLocaleString()}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-black/40 border border-slate-200 dark:border-white/[0.06] space-y-0.5">
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Uncompressed Size</span>
                <div className="text-sm font-bold font-mono text-cyan-600 dark:text-cyan-400 tabular-nums">
                  {(manifest.archiveStructure.totalUncompressedBytes / (1024 * 1024)).toFixed(1)} MB
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-black/40 border border-slate-200 dark:border-white/[0.06] space-y-0.5">
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Source User</span>
                <div className="text-sm font-bold font-mono text-slate-800 dark:text-slate-200">
                  {manifest.sourceSystem?.username || 'Unknown'}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-black/40 border border-slate-200 dark:border-white/[0.06] space-y-0.5">
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Source Hostname</span>
                <div className="text-sm font-bold font-mono text-slate-800 dark:text-slate-200 truncate" title={manifest.sourceSystem?.hostname}>
                  {manifest.sourceSystem?.hostname || 'Unknown'}
                </div>
              </div>
            </div>

            {/* Path Mapping & Destination Rules */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center space-x-2">
                  <Sliders className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-400 stroke-[2]" />
                  <span>Destination Mapping Mode</span>
                </h4>

                <div className="space-y-3">
                  <CustomRadio
                    checked={destinationMode === 'mapped'}
                    onChange={() => setDestinationMode('mapped')}
                    label="User-Profile Remapped (Recommended)"
                    description={`Maps original user profile (${manifest.sourceSystem?.username}) to target account (${userProfileMapping.targetUser}).`}
                  />

                  <CustomRadio
                    checked={destinationMode === 'custom'}
                    onChange={() => setDestinationMode('custom')}
                    label="Custom Extraction Folder"
                    description="Restores all files neatly into a dedicated folder without touching system paths."
                  />

                  <CustomRadio
                    checked={destinationMode === 'original'}
                    onChange={() => setDestinationMode('original')}
                    label="Exact Original Absolute Paths"
                    description="Requires exact same drive letters and user account paths on target machine."
                  />
                </div>

                {destinationMode === 'custom' && (
                  <div className="pt-2">
                    <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1">Target Directory</label>
                    <input
                      type="text"
                      value={customDestinationRoot}
                      onChange={(e) => setCustomDestinationRoot(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-100 dark:bg-[#0C121D] border border-slate-300 dark:border-white/[0.08] rounded-xl text-xs text-slate-900 dark:text-white font-mono"
                    />
                  </div>
                )}
              </div>

              {/* Conflict Resolution & Integrity (Custom Controls) */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center space-x-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-400 stroke-[2]" />
                  <span>Safety & Conflict Strategy</span>
                </h4>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-slate-600 dark:text-slate-400 block mb-1">Conflict Policy:</label>
                    <CustomSelect
                      value={conflictStrategy}
                      onChange={(val) => setConflictStrategy(val as ConflictStrategy)}
                      options={conflictOptions}
                    />
                  </div>

                  <div className="pt-1 space-y-2">
                    <CustomCheckbox
                      checked={verifyIntegrity}
                      onChange={setVerifyIntegrity}
                      label="Verify SHA-256 integrity hash for every restored file"
                    />

                    <CustomCheckbox
                      checked={dryRun}
                      onChange={setDryRun}
                      label="Dry Run (Simulate restoration without writing to disk)"
                    />
                  </div>
                </div>

                <div className="pt-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleStartRestore}
                    disabled={isRestoring}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-cyan-500 hover:from-cyan-300 hover:to-cyan-400 text-slate-950 font-bold text-xs flex items-center justify-center space-x-2 shadow-[0_0_20px_rgba(6,182,212,0.3)] transition-all"
                  >
                    <Play className="w-4 h-4 stroke-[2.5]" />
                    <span>Execute Safe Restoration</span>
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Restoration Live Progress */}
      <AnimatePresence>
        {isRestoring && restoreProgress && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="surface-card rounded-3xl p-6 space-y-3 border border-cyan-500/30 shadow-[0_0_40px_rgba(6,182,212,0.15)]"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3.5">
                <div className="w-10 h-10 rounded-full bg-cyan-500/10 dark:bg-cyan-950/70 border border-cyan-500/35 flex items-center justify-center text-cyan-600 dark:text-cyan-400 font-bold font-mono">
                  {restoreProgress.percent}%
                </div>
                <div>
                  <span className="text-sm font-bold text-slate-900 dark:text-white capitalize">{restoreProgress.phase}...</span>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono truncate max-w-lg mt-0.5">
                    {restoreProgress.currentFile}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCancelRestore}
                className="px-3.5 py-1.5 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-300 text-xs font-semibold hover:bg-rose-500/25 border border-rose-500/30"
              >
                Abort
              </button>
            </div>

            <div className="w-full bg-slate-200 dark:bg-black/40 h-2 rounded-full overflow-hidden p-[1px] border border-slate-300 dark:border-white/[0.06]">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                animate={{ width: `${Math.min(100, Math.max(1, restoreProgress.percent))}%` }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              />
            </div>

            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              <span>Restored: {restoreProgress.filesRestored} | Skipped: {restoreProgress.filesSkipped}</span>
              <span className="text-cyan-600 dark:text-cyan-300 font-bold">Speed: {((restoreProgress.speedBps || 0) / (1024 * 1024)).toFixed(1)} MB/s</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Final Restoration Report Summary */}
      <AnimatePresence>
        {finalReport && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-2xl surface-card border border-emerald-500/35 p-6 space-y-4"
          >
            <div className="flex items-center space-x-3.5">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 stroke-[2]" />
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">Restoration Completed Successfully</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Restored {finalReport.totalFilesRestored} files ({finalReport.totalFilesSkipped} skipped) in {finalReport.elapsedDurationSec} seconds.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
