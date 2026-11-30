import { contextBridge, ipcRenderer } from 'electron';
import {
  PackageOptions,
  RestoreOptions,
  ScanStats,
  PackageProgress,
  RestoreProgress,
} from '../shared/types';

export const electronApi = {
  // Drives & defaults
  getAvailableDrives: () => ipcRenderer.invoke('scanner:get-drives'),
  getUserDefaultDirectories: () => ipcRenderer.invoke('scanner:get-user-defaults'),
  autoDetectFolders: () => ipcRenderer.invoke('scanner:auto-detect-folders'),

  // Scanner
  startScan: (rootPaths: string[], options: any) =>
    ipcRenderer.invoke('scanner:start', rootPaths, options),
  cancelScan: () => ipcRenderer.invoke('scanner:cancel'),
  onScanProgress: (callback: (stats: ScanStats, currentItem: string) => void) => {
    const listener = (_: any, stats: ScanStats, currentItem: string) => callback(stats, currentItem);
    ipcRenderer.on('scanner:progress', listener);
    return () => ipcRenderer.removeListener('scanner:progress', listener);
  },

  // Packager
  createPackage: (files: any[], projects: any[], options: PackageOptions) =>
    ipcRenderer.invoke('packager:start', files, projects, options),
  cancelPackage: () => ipcRenderer.invoke('packager:cancel'),
  onPackageProgress: (callback: (progress: PackageProgress) => void) => {
    const listener = (_: any, progress: PackageProgress) => callback(progress);
    ipcRenderer.on('packager:progress', listener);
    return () => ipcRenderer.removeListener('packager:progress', listener);
  },

  // Restorer
  inspectArchive: (archivePath: string) =>
    ipcRenderer.invoke('restorer:inspect', archivePath),
  restoreArchive: (options: RestoreOptions) =>
    ipcRenderer.invoke('restorer:start', options),
  cancelRestore: () => ipcRenderer.invoke('restorer:cancel'),
  onRestoreProgress: (callback: (progress: RestoreProgress) => void) => {
    const listener = (_: any, progress: RestoreProgress) => callback(progress);
    ipcRenderer.on('restorer:progress', listener);
    return () => ipcRenderer.removeListener('restorer:progress', listener);
  },

  // Dialogs & Shell
  selectDirectory: (defaultPath?: string) =>
    ipcRenderer.invoke('dialog:select-directory', defaultPath),
  selectArchiveFile: () => ipcRenderer.invoke('dialog:select-archive-file'),
  openPath: (pathStr: string) => ipcRenderer.invoke('shell:open-path', pathStr),
  showItemInFolder: (pathStr: string) => ipcRenderer.invoke('shell:show-item-in-folder', pathStr),
  openExternal: (url: string) => ipcRenderer.invoke('shell:open-external', url),

  // Window Controls
  minimizeWindow: () => ipcRenderer.invoke('window:minimize'),
  maximizeWindow: () => ipcRenderer.invoke('window:maximize'),
  closeWindow: () => ipcRenderer.invoke('window:close'),
};

contextBridge.exposeInMainWorld('repackApi', electronApi);
