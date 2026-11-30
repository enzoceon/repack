import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron';
import * as path from 'path';
import { ScannerService } from './scanner';
import { PackagerService } from './packager';
import { RestorerService } from './restorer';
import { PackageOptions, RestoreOptions } from '../shared/types';

let mainWindow: BrowserWindow | null = null;
const scannerService = new ScannerService();
const packagerService = new PackagerService();
const restorerService = new RestorerService();

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1300,
    height: 860,
    minWidth: 1050,
    minHeight: 700,
    title: 'REPACK',
    frame: false,
    backgroundColor: '#080d1a',
    icon: path.join(__dirname, '../../dist/icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
    },
  });

  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../../dist/index.html'));
  }

  // Prevent pinch-to-zoom on touchscreen/precision touchpads (native Windows apps zoom only on Ctrl+/Ctrl-)
  mainWindow.webContents.setVisualZoomLevelLimits(1, 1);

  // Open external web links in the user's default browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https:') || url.startsWith('http:') || url.startsWith('mailto:')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Window controls
ipcMain.handle('window:minimize', () => {
  mainWindow?.minimize();
});

ipcMain.handle('window:maximize', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow?.maximize();
  }
});

ipcMain.handle('window:close', () => {
  mainWindow?.close();
});

// Scanner IPC
ipcMain.handle('scanner:get-drives', async () => {
  return scannerService.getAvailableDrives();
});

ipcMain.handle('scanner:get-user-defaults', async () => {
  return scannerService.getUserDefaultDirectories();
});

ipcMain.handle('scanner:auto-detect-folders', async () => {
  return scannerService.autoDetectFolders();
});

ipcMain.handle('scanner:start', async (_, rootPaths: string[], options: any) => {
  return scannerService.scanPaths(rootPaths, {
    ...options,
    onProgress: (stats, currentItem) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('scanner:progress', stats, currentItem);
      }
    },
  });
});

ipcMain.handle('scanner:cancel', () => {
  scannerService.cancelScan();
  return { success: true };
});

// Packager IPC
ipcMain.handle('packager:start', async (_, files: any[], projects: any[], options: PackageOptions) => {
  return packagerService.createPackage(files, projects, options, (progress) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('packager:progress', progress);
    }
  });
});

ipcMain.handle('packager:cancel', () => {
  packagerService.cancelPackaging();
  return { success: true };
});

// Restorer IPC
ipcMain.handle('restorer:inspect', async (_, archivePath: string) => {
  return restorerService.inspectArchive(archivePath);
});

ipcMain.handle('restorer:start', async (_, options: RestoreOptions) => {
  return restorerService.restoreArchive(options, (progress) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('restorer:progress', progress);
    }
  });
});

ipcMain.handle('restorer:cancel', () => {
  restorerService.cancelRestoration();
  return { success: true };
});

// Dialogs & Shell
ipcMain.handle('dialog:select-directory', async (_, defaultPath?: string) => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    properties: ['openDirectory'],
    defaultPath: defaultPath || app.getPath('desktop'),
  });
  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

ipcMain.handle('dialog:select-archive-file', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    properties: ['openFile'],
    filters: [
      { name: 'REPACK Archives (*.zip)', extensions: ['zip'] },
      { name: 'All Files', extensions: ['*'] },
    ],
  });
  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

ipcMain.handle('shell:open-path', async (_, pathStr: string) => {
  return shell.openPath(pathStr);
});

ipcMain.handle('shell:show-item-in-folder', async (_, pathStr: string) => {
  shell.showItemInFolder(pathStr);
  return true;
});

ipcMain.handle('shell:open-external', async (_, url: string) => {
  if (typeof url === 'string' && (url.startsWith('https://') || url.startsWith('http://') || url.startsWith('mailto:'))) {
    await shell.openExternal(url);
    return true;
  }
  return false;
});
