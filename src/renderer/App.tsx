import React, { useState, useEffect, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Titlebar } from './components/Titlebar';
import { Sidebar } from './components/Sidebar';
import { DashboardTab } from './components/tabs/DashboardTab';
import { ScanTab } from './components/tabs/ScanTab';
import { SelectionTab } from './components/tabs/SelectionTab';
import { PackageTab } from './components/tabs/PackageTab';
import { RestoreTab } from './components/tabs/RestoreTab';
import { AiCompanionTab } from './components/tabs/AiCompanionTab';
import { SettingsTab } from './components/tabs/SettingsTab';
import { SplashScreen } from './components/SplashScreen';
import {
  DriveInfo,
  ScannedFile,
  ProjectGroup,
  ScanStats,
  PackageProgress,
  RestoreProgress,
  PackageOptions,
  RestoreOptions,
  RestorationReport,
} from '../shared/types';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [drives, setDrives] = useState<DriveInfo[]>([
    {
      letter: 'C:',
      label: 'Windows OS',
      totalBytes: 512 * 1024 * 1024 * 1024,
      freeBytes: 180 * 1024 * 1024 * 1024,
      usedBytes: 332 * 1024 * 1024 * 1024,
      isSystem: true,
    },
  ]);
  const [defaultDirs, setDefaultDirs] = useState<string[]>([
    'C:\\Users\\kunta\\Desktop',
    'C:\\Users\\kunta\\Documents',
    'C:\\Users\\kunta\\Projects',
    'C:\\Users\\kunta\\.vscode',
    'C:\\Users\\kunta\\.ssh',
  ]);

  // Scanned data
  const [files, setFiles] = useState<ScannedFile[]>([]);
  const [projects, setProjects] = useState<ProjectGroup[]>([]);
  const [scanStats, setScanStats] = useState<ScanStats | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [currentScanningPath, setCurrentScanningPath] = useState<string>('');

  // Packaging data
  const [isPackaging, setIsPackaging] = useState<boolean>(false);
  const [packageProgress, setPackageProgress] = useState<PackageProgress | null>(null);

  // Restoring data
  const [isRestoring, setIsRestoring] = useState<boolean>(false);
  const [restoreProgress, setRestoreProgress] = useState<RestoreProgress | null>(null);

  // Splash Screen on startup
  const [showSplash, setShowSplash] = useState<boolean>(true);

  // Keyboard navigation & global UI zoom shortcuts
  useEffect(() => {
    const getZoom = (): number => {
      try {
        const val = localStorage.getItem('repack_zoom');
        return val ? parseFloat(val) : 1;
      } catch {
        return 1;
      }
    };

    const setZoom = (val: number) => {
      const clamped = Math.min(1.5, Math.max(0.7, Math.round(val * 100) / 100));
      try {
        (document.body.style as any).zoom = clamped;
        localStorage.setItem('repack_zoom', clamped.toString());
        window.dispatchEvent(new CustomEvent('repack-zoom-changed', { detail: clamped }));
      } catch {
        // ignore
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key >= '1' && e.key <= '7') {
          e.preventDefault();
          const tabMap = ['dashboard', 'scan', 'selection', 'package', 'restore', 'ai-prompt', 'settings'];
          const index = parseInt(e.key, 10) - 1;
          if (tabMap[index]) {
            setActiveTab(tabMap[index]);
          }
        } else if (e.key === '=' || e.key === '+' || e.code === 'NumpadAdd' || e.code === 'Equal') {
          e.preventDefault();
          setZoom(getZoom() + 0.05);
        } else if (e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract' || e.code === 'Minus') {
          e.preventDefault();
          setZoom(getZoom() - 0.05);
        } else if (e.key === '0' || e.code === 'Numpad0' || e.code === 'Digit0') {
          e.preventDefault();
          setZoom(1.0);
        }
      }
    };

    // Block accidental pinch-to-zoom gestures from touchpad or touchscreen fingers
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey) {
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('wheel', handleWheel);
    };
  }, []);

  // Load drives & user default dirs on mount
  useEffect(() => {
    const api = (window as any).repackApi;
    if (api) {
      api.getAvailableDrives().then((res: DriveInfo[]) => {
        if (res && res.length > 0) setDrives(res);
      }).catch(console.error);

      api.getUserDefaultDirectories().then((res: string[]) => {
        if (res && res.length > 0) setDefaultDirs(res);
      }).catch(console.error);

      // Listeners
      const unsubScan = api.onScanProgress((stats: ScanStats, currentItem: string) => {
        setScanStats(stats);
        setCurrentScanningPath(currentItem);
      });

      const unsubPkg = api.onPackageProgress((prog: PackageProgress) => {
        setPackageProgress(prog);
        if (prog.phase === 'completed' || prog.phase === 'cancelled' || prog.phase === 'error') {
          setIsPackaging(false);
        }
      });

      const unsubRest = api.onRestoreProgress((prog: RestoreProgress) => {
        setRestoreProgress(prog);
        if (prog.phase === 'completed' || prog.phase === 'cancelled' || prog.phase === 'error') {
          setIsRestoring(false);
        }
      });

      return () => {
        unsubScan();
        unsubPkg();
        unsubRest();
      };
    }
  }, []);

  // Handlers
  const handleStartScan = async (paths: string[], ignoreHeavy: boolean) => {
    setIsScanning(true);
    setScanStats(null);
    setCurrentScanningPath('Initiating filesystem discovery...');

    const api = (window as any).repackApi;
    if (api) {
      try {
        const result = await api.startScan(paths, { ignoreHeavyDirs: ignoreHeavy });
        if (result) {
          setFiles(result.files || []);
          setProjects(result.projects || []);
          setScanStats(result.stats || null);
          setActiveTab('selection');
        }
      } catch (err) {
        console.error('Scan failed:', err);
      } finally {
        setIsScanning(false);
      }
    }
  };

  const handleCancelScan = async () => {
    const api = (window as any).repackApi;
    if (api) {
      await api.cancelScan();
    }
    setIsScanning(false);
  };

  const handleToggleFile = (fileId: string) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === fileId ? { ...f, selected: !f.selected } : f))
    );
  };

  const handleBulkSelect = (fileIds: string[], select: boolean) => {
    const idSet = new Set(fileIds);
    setFiles((prev) =>
      prev.map((f) => (idSet.has(f.id) ? { ...f, selected: select } : f))
    );
  };

  const handleStartPackage = async (options: PackageOptions) => {
    setIsPackaging(true);
    setPackageProgress(null);

    const api = (window as any).repackApi;
    const selectedFiles = files.filter((f) => f.selected);

    if (api) {
      try {
        await api.createPackage(selectedFiles, projects, options);
      } catch (err: any) {
        console.error('Packaging failed:', err);
        setPackageProgress((prev) => ({
          phase: 'error',
          currentFile: err.message || 'Packaging error',
          filesProcessed: 0,
          totalFiles: selectedFiles.length,
          bytesProcessed: 0,
          totalBytes: 0,
          percent: 0,
          speedBps: 0,
          estimatedTimeRemainingSec: 0,
          elapsedSec: 0,
          error: err.message,
        }));
      } finally {
        setIsPackaging(false);
      }
    }
  };

  const handleCancelPackage = async () => {
    const api = (window as any).repackApi;
    if (api) {
      await api.cancelPackage();
    }
    setIsPackaging(false);
  };

  const handleStartRestore = async (options: RestoreOptions): Promise<RestorationReport | void> => {
    setIsRestoring(true);
    setRestoreProgress(null);

    const api = (window as any).repackApi;
    if (api) {
      try {
        const report = await api.restoreArchive(options);
        return report;
      } catch (err: any) {
        console.error('Restore failed:', err);
      } finally {
        setIsRestoring(false);
      }
    }
  };

  const handleCancelRestore = async () => {
    const api = (window as any).repackApi;
    if (api) {
      await api.cancelRestore();
    }
    setIsRestoring(false);
  };

  const { selectedCount, totalSizeMb } = useMemo(() => {
    let count = 0;
    let bytes = 0;
    for (const f of files) {
      if (f.selected) {
        count++;
        bytes += f.size || 0;
      }
    }
    return {
      selectedCount: count,
      totalSizeMb: bytes / (1024 * 1024),
    };
  }, [files]);

  return (
    <>
      <AnimatePresence>
        {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      </AnimatePresence>
      <div className="h-screen w-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-primary)] overflow-hidden font-sans">
      {/* Frameless Windows Desktop Titlebar */}
      <Titlebar activeTab={activeTab} />

      {/* Main Workspace Frame */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar with Apple-grade Motion */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          selectedCount={selectedCount}
          totalSizeMb={totalSizeMb}
        />

        {/* Central Viewport with Fluid Page Transitions */}
        <main className="flex-1 flex flex-col overflow-hidden bg-[var(--bg-main)] relative">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <DashboardTab
                key="dashboard"
                drives={drives}
                scannedFilesCount={files.length}
                selectedFilesCount={selectedCount}
                totalSizeMb={totalSizeMb}
                onNavigate={setActiveTab}
                onQuickScan={() => {
                  setActiveTab('scan');
                }}
              />
            )}

            {activeTab === 'scan' && (
              <ScanTab
                key="scan"
                drives={drives}
                defaultDirs={defaultDirs}
                isScanning={isScanning}
                scanStats={scanStats}
                currentScanningPath={currentScanningPath}
                onStartScan={handleStartScan}
                onCancelScan={handleCancelScan}
                onProceedToSelection={() => setActiveTab('selection')}
                hasScannedFiles={files.length > 0}
              />
            )}

            {activeTab === 'selection' && (
              <SelectionTab
                key="selection"
                files={files}
                projects={projects}
                onToggleFile={handleToggleFile}
                onBulkSelect={handleBulkSelect}
                onProceedToPackage={() => setActiveTab('package')}
              />
            )}

            {activeTab === 'package' && (
              <PackageTab
                key="package"
                files={files}
                projects={projects}
                isPackaging={isPackaging}
                packageProgress={packageProgress}
                onStartPackage={handleStartPackage}
                onCancelPackage={handleCancelPackage}
                onNavigateToAiPrompt={() => setActiveTab('ai-prompt')}
              />
            )}

            {activeTab === 'restore' && (
              <RestoreTab
                key="restore"
                isRestoring={isRestoring}
                restoreProgress={restoreProgress}
                onStartRestore={handleStartRestore}
                onCancelRestore={handleCancelRestore}
              />
            )}

            {activeTab === 'ai-prompt' && <AiCompanionTab key="ai-prompt" />}

            {activeTab === 'settings' && <SettingsTab key="settings" />}
          </AnimatePresence>
        </main>
      </div>
    </div>
    </>
  );
};

export default App;
