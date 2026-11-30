import * as fs from 'fs/promises';
import * as fsSync from 'fs';
import * as path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import {
  ScannedFile,
  ProjectGroup,
  ProjectType,
  FileCategory,
  DriveInfo,
  ScanStats
} from '../shared/types';

const execAsync = promisify(exec);

// Sensitive patterns (names or extensions)
const SENSITIVE_PATTERNS = [
  /^\.env(\..+)?$/i,
  /^id_rsa/i,
  /^id_ed25519/i,
  /\.pem$/i,
  /\.key$/i,
  /\.pfx$/i,
  /\.p12$/i,
  /\.keystore$/i,
  /credentials(\.json|\.ini|\.xml)?$/i,
  /secret(s)?(\.json|\.yaml|\.yml)?$/i,
  /auth_token/i,
  /\.npmrc$/i,
  /\.dockercfg$/i,
  /\.aws[\\\/]credentials/i,
];

// Default ignored heavy directories (can be toggled by user)
const DEFAULT_IGNORE_DIRS = new Set([
  'node_modules',
  'target',
  '.gradle',
  '.cache',
  '__pycache__',
  '.pytest_cache',
  'bin',
  'obj',
  '.next',
  '.nuxt',
  '.turbo',
  'dist',
  'build',
  'out',
  'vendor',
  '.dart_tool',
  'AppData\\Local\\Temp',
  '$Recycle.Bin',
  'System Volume Information',
  'Windows',
]);

// Windows protected system paths to avoid blindly scanning
const PROTECTED_SYSTEM_PATHS = [
  'C:\\Windows',
  'C:\\Program Files',
  'C:\\Program Files (x86)',
  'C:\\ProgramData\\Microsoft',
  'C:\\$Recycle.Bin',
  'C:\\System Volume Information',
  'C:\\pagefile.sys',
  'C:\\hiberfil.sys',
  'C:\\swapfile.sys',
];

export class ScannerService {
  private visitedRealPaths = new Set<string>();
  private isCancelled = false;

  public cancelScan() {
    this.isCancelled = true;
  }

  /**
   * Discovers available logical drives on Windows
   */
  public async getAvailableDrives(): Promise<DriveInfo[]> {
    const drives: DriveInfo[] = [];

    try {
      if (process.platform === 'win32') {
        // Query logical drives using wmic or powershell
        const { stdout } = await execAsync(
          'powershell -NoProfile -Command "Get-CimInstance Win32_LogicalDisk | Select-Object DeviceID, VolumeName, Size, FreeSpace, DriveType | ConvertTo-Json -Compress"'
        );

        if (stdout.trim()) {
          const parsed = JSON.parse(stdout);
          const rawDrives = Array.isArray(parsed) ? parsed : [parsed];

          for (const d of rawDrives) {
            // DriveType 3 is local fixed disk, 2 is removable, 4 is network
            if (d.DeviceID && (d.DriveType === 3 || d.DriveType === 2)) {
              const total = parseInt(d.Size || '0', 10);
              const free = parseInt(d.FreeSpace || '0', 10);
              drives.push({
                letter: d.DeviceID,
                label: d.VolumeName || (d.DeviceID === 'C:' ? 'System' : 'Local Disk'),
                totalBytes: total,
                freeBytes: free,
                usedBytes: Math.max(0, total - free),
                isSystem: d.DeviceID.toUpperCase() === 'C:',
              });
            }
          }
        }
      }
    } catch {
      // Fallback: check C: and D: directly
      for (const letter of ['C:', 'D:', 'E:']) {
        try {
          if (fsSync.existsSync(letter + '\\')) {
            drives.push({
              letter,
              label: letter === 'C:' ? 'System' : 'Local Disk',
              totalBytes: 500 * 1024 * 1024 * 1024,
              freeBytes: 250 * 1024 * 1024 * 1024,
              usedBytes: 250 * 1024 * 1024 * 1024,
              isSystem: letter === 'C:',
            });
          }
        } catch {
          // ignore
        }
      }
    }

    if (drives.length === 0) {
      drives.push({
        letter: 'C:',
        label: 'System Disk',
        totalBytes: 500 * 1024 * 1024 * 1024,
        freeBytes: 250 * 1024 * 1024 * 1024,
        usedBytes: 250 * 1024 * 1024 * 1024,
        isSystem: true,
      });
    }

    return drives;
  }

  /**
   * Common user directories on Windows (Desktop, Documents, Downloads, Pictures, Music, Videos, Projects, etc.)
   */
  public getUserDefaultDirectories(): string[] {
    const home = process.env.USERPROFILE || process.env.HOME || 'C:\\Users\\Default';
    const candidates = [
      path.join(home, 'Desktop'),
      path.join(home, 'Documents'),
      path.join(home, 'Downloads'),
      path.join(home, 'Pictures'),
      path.join(home, 'Music'),
      path.join(home, 'Videos'),
      path.join(home, 'Projects'),
      path.join(home, 'source'),
      path.join(home, 'repos'),
      path.join(home, 'Development'),
      path.join(home, 'workspace'),
      path.join(home, '.ssh'),
      path.join(home, '.vscode'),
      path.join(home, '.aws'),
      path.join(home, '.docker'),
      path.join(home, 'AppData', 'Roaming', 'Code', 'User'),
    ];

    return candidates.filter((p) => {
      try {
        return fsSync.existsSync(p);
      } catch {
        return false;
      }
    });
  }

  /**
   * Comprehensive auto-detection of all Windows user libraries, drives, and developer workspaces
   */
  public async autoDetectFolders(): Promise<Array<{
    path: string;
    name: string;
    category: 'library' | 'code' | 'config' | 'drive' | 'custom';
    icon: string;
    description: string;
  }>> {
    const home = process.env.USERPROFILE || process.env.HOME || 'C:\\Users\\Default';
    const results: Array<{
      path: string;
      name: string;
      category: 'library' | 'code' | 'config' | 'drive' | 'custom';
      icon: string;
      description: string;
    }> = [];

    const candidates: Array<{
      path: string;
      name: string;
      category: 'library' | 'code' | 'config' | 'drive';
      icon: string;
      description: string;
    }> = [
      { path: path.join(home, 'Desktop'), name: 'Desktop', category: 'library', icon: 'monitor', description: 'User desktop files and shortcuts' },
      { path: path.join(home, 'Documents'), name: 'Documents', category: 'library', icon: 'file-text', description: 'Personal and work documents' },
      { path: path.join(home, 'Downloads'), name: 'Downloads', category: 'library', icon: 'download', description: 'Downloaded files and installers' },
      { path: path.join(home, 'Pictures'), name: 'Pictures', category: 'library', icon: 'image', description: 'Photos, images, and screenshots' },
      { path: path.join(home, 'Music'), name: 'Music', category: 'library', icon: 'music', description: 'Audio tracks and sound libraries' },
      { path: path.join(home, 'Videos'), name: 'Videos', category: 'library', icon: 'video', description: 'Recorded media and videos' },
      { path: path.join(home, 'Projects'), name: 'Projects', category: 'code', icon: 'code', description: 'Active software projects' },
      { path: path.join(home, 'source'), name: 'Source', category: 'code', icon: 'code', description: 'Source code repositories' },
      { path: path.join(home, 'repos'), name: 'Repos', category: 'code', icon: 'code', description: 'Git repositories and clones' },
      { path: path.join(home, 'Development'), name: 'Development', category: 'code', icon: 'code', description: 'Development workspace' },
      { path: path.join(home, 'workspace'), name: 'Workspace', category: 'code', icon: 'code', description: 'Local project workspace' },
      { path: path.join(home, '.ssh'), name: 'SSH Keys', category: 'config', icon: 'shield', description: 'SSH configuration and key pairs' },
      { path: path.join(home, '.vscode'), name: 'VS Code Extensions', category: 'config', icon: 'settings', description: 'Editor extensions and preferences' },
      { path: path.join(home, '.aws'), name: 'AWS Credentials', category: 'config', icon: 'shield', description: 'Cloud authentication profiles' },
      { path: path.join(home, '.docker'), name: 'Docker Config', category: 'config', icon: 'settings', description: 'Container daemon configurations' },
      { path: path.join(home, 'AppData', 'Roaming', 'Code', 'User'), name: 'VS Code User Settings', category: 'config', icon: 'settings', description: 'Keybindings and snippets' },
    ];

    for (const item of candidates) {
      try {
        if (fsSync.existsSync(item.path)) {
          results.push(item);
        }
      } catch {
        // skip inaccessible
      }
    }

    return results;
  }

  /**
   * Detects project type given a directory and its entries
   */
  public detectProjectType(dirPath: string, fileNames: Set<string>): ProjectType | undefined {
    if (fileNames.has('package.json')) return 'node';
    if (fileNames.has('Cargo.toml')) return 'rust';
    if (fileNames.has('pyproject.toml') || fileNames.has('requirements.txt') || fileNames.has('Pipfile')) return 'python';
    if (fileNames.has('go.mod')) return 'go';
    if (fileNames.has('pubspec.yaml')) return 'flutter';
    if (fileNames.has('pom.xml') || fileNames.has('build.gradle') || fileNames.has('build.gradle.kts')) return 'java';
    if (fileNames.has('CMakeLists.txt') || fileNames.has('Makefile')) return 'cpp';
    if (Array.from(fileNames).some((f) => f.endsWith('.sln') || f.endsWith('.csproj'))) return 'dotnet';
    if (fileNames.has('Dockerfile') || fileNames.has('docker-compose.yml') || fileNames.has('docker-compose.yaml')) return 'docker';
    if (fileNames.has('.git')) return 'git';
    return undefined;
  }

  /**
   * Classifies a file into a category
   */
  public classifyFile(filePath: string, fileName: string, size: number): {
    category: FileCategory;
    isSensitive: boolean;
    sensitiveReason?: string;
  } {
    const ext = path.extname(fileName).toLowerCase();

    // Check sensitive first
    for (const pattern of SENSITIVE_PATTERNS) {
      if (pattern.test(fileName) || pattern.test(filePath)) {
        return {
          category: 'sensitive',
          isSensitive: true,
          sensitiveReason: `Potential credential / secret: matched pattern ${pattern.toString()}`,
        };
      }
    }

    // Config files
    if (
      fileName.startsWith('.') ||
      ['.json', '.yaml', '.yml', '.toml', '.ini', '.cfg', '.conf', '.config', '.xml', '.editorconfig'].includes(ext) ||
      filePath.includes('.vscode') ||
      filePath.includes('.ssh')
    ) {
      return { category: 'config', isSensitive: false };
    }

    // Source code
    const sourceExts = new Set([
      '.ts', '.tsx', '.js', '.jsx', '.py', '.rs', '.go', '.cs', '.java', '.kt',
      '.c', '.cpp', '.h', '.hpp', '.dart', '.swift', '.php', '.rb', '.sh',
      '.ps1', '.bat', '.cmd', '.sql', '.html', '.css', '.scss', '.vue', '.svelte'
    ]);
    if (sourceExts.has(ext)) {
      return { category: 'source', isSensitive: false };
    }

    // Documents
    const docExts = new Set([
      '.md', '.txt', '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx',
      '.csv', '.rtf', '.odt', '.ods', '.odp'
    ]);
    if (docExts.has(ext)) {
      return { category: 'document', isSensitive: false };
    }

    // Media
    const mediaExts = new Set([
      '.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.ico', '.bmp', '.tiff',
      '.mp4', '.mkv', '.avi', '.mov', '.webm', '.mp3', '.wav', '.flac', '.ogg',
      '.psd', '.ai', '.blend', '.fig'
    ]);
    if (mediaExts.has(ext)) {
      return { category: 'media', isSensitive: false };
    }

    // Archives
    if (['.zip', '.tar', '.gz', '.7z', '.rar', '.bz2'].includes(ext)) {
      return { category: 'archive', isSensitive: false };
    }

    return { category: 'other', isSensitive: false };
  }

  /**
   * Scans an array of root paths with streaming progress and smart categorization
   */
  public async scanPaths(
    rootPaths: string[],
    options: {
      excludePatterns?: string[];
      ignoreHeavyDirs?: boolean;
      maxDepth?: number;
      onProgress?: (stats: ScanStats, currentItem: string) => void;
    } = {}
  ): Promise<{
    files: ScannedFile[];
    projects: ProjectGroup[];
    stats: ScanStats;
    inaccessiblePaths: string[];
  }> {
    this.isCancelled = false;
    this.visitedRealPaths.clear();

    const startTime = Date.now();
    const files: ScannedFile[] = [];
    const projectsMap = new Map<string, ProjectGroup>();
    const inaccessiblePaths: string[] = [];
    const ignoreHeavyDirs = options.ignoreHeavyDirs ?? true;
    const maxDepth = options.maxDepth ?? 30;

    const stats: ScanStats = {
      totalFilesFound: 0,
      totalBytesFound: 0,
      filesSelected: 0,
      bytesSelected: 0,
      projectsFound: 0,
      sensitiveFilesFound: 0,
      skippedInaccessibleCount: 0,
      elapsedMs: 0,
      isScanning: true,
    };

    let fileCounter = 0;

    const processDirectory = async (dirPath: string, currentDepth: number, currentProject?: ProjectGroup) => {
      if (this.isCancelled || currentDepth > maxDepth) return;

      // Avoid scanning system protected paths
      for (const protectedPath of PROTECTED_SYSTEM_PATHS) {
        if (dirPath.toLowerCase().startsWith(protectedPath.toLowerCase())) {
          return;
        }
      }

      // Check loop / junction recursion
      try {
        const real = await fs.realpath(dirPath);
        if (this.visitedRealPaths.has(real)) {
          return;
        }
        this.visitedRealPaths.add(real);
      } catch {
        inaccessiblePaths.push(dirPath);
        stats.skippedInaccessibleCount++;
        return;
      }

      let entries: fsSync.Dirent[];
      try {
        entries = await fs.readdir(dirPath, { withFileTypes: true });
      } catch {
        inaccessiblePaths.push(dirPath);
        stats.skippedInaccessibleCount++;
        return;
      }

      const fileNames = new Set(entries.map((e) => e.name));
      const detectedType = this.detectProjectType(dirPath, fileNames);

      let activeProject = currentProject;
      if (detectedType && !activeProject) {
        const projectName = path.basename(dirPath);
        activeProject = {
          id: `proj_${projectsMap.size + 1}`,
          name: projectName,
          rootPath: dirPath,
          projectType: detectedType,
          fileCount: 0,
          totalSize: 0,
          hasGit: fileNames.has('.git'),
          hasSensitive: false,
          selected: true,
        };
        projectsMap.set(dirPath, activeProject);
        stats.projectsFound = projectsMap.size;
      }

      // Process entries
      for (const entry of entries) {
        if (this.isCancelled) break;

        const fullPath = path.join(dirPath, entry.name);

        if (entry.isDirectory()) {
          // Check if we should skip heavy directories
          if (ignoreHeavyDirs && DEFAULT_IGNORE_DIRS.has(entry.name)) {
            continue;
          }

          // User custom exclusions
          if (options.excludePatterns && options.excludePatterns.some((pat) => fullPath.includes(pat))) {
            continue;
          }

          await processDirectory(fullPath, currentDepth + 1, activeProject);
        } else if (entry.isFile()) {
          try {
            const stat = await fs.stat(fullPath);
            const { category, isSensitive, sensitiveReason } = this.classifyFile(fullPath, entry.name, stat.size);

            fileCounter++;
            const fileId = `file_${fileCounter}`;

            // Generate clean archivePath preserving original drive and path
            // e.g. C:\Users\user\Desktop\file.txt -> FILES/Drive_C/Users/user/Desktop/file.txt
            const normalized = path.resolve(fullPath).replace(/\\/g, '/');
            const driveMatch = normalized.match(/^([a-zA-Z]):\/(.*)$/);
            const archivePath = driveMatch
              ? `FILES/Drive_${driveMatch[1].toUpperCase()}/${driveMatch[2]}`
              : `FILES/Root/${normalized.replace(/^\/+/, '')}`;

            const scannedFile: ScannedFile = {
              id: fileId,
              originalPath: fullPath,
              relativePath: path.relative(activeProject ? activeProject.rootPath : dirPath, fullPath),
              archivePath,
              fileName: entry.name,
              extension: path.extname(entry.name).toLowerCase(),
              size: stat.size,
              modifiedTime: stat.mtime.toISOString(),
              category,
              projectType: activeProject?.projectType,
              projectName: activeProject?.name,
              isSensitive,
              sensitiveReason,
              selected: true,
              isExcluded: false,
            };

            files.push(scannedFile);

            stats.totalFilesFound++;
            stats.totalBytesFound += stat.size;
            stats.filesSelected++;
            stats.bytesSelected += stat.size;

            if (isSensitive) {
              stats.sensitiveFilesFound++;
              if (activeProject) activeProject.hasSensitive = true;
            }

            if (activeProject) {
              activeProject.fileCount++;
              activeProject.totalSize += stat.size;
            }

            // Report progress every 50 files
            if (fileCounter % 50 === 0) {
              stats.elapsedMs = Date.now() - startTime;
              stats.currentDirectory = dirPath;
              if (options.onProgress) {
                options.onProgress(stats, fullPath);
              }
            }
          } catch {
            inaccessiblePaths.push(fullPath);
            stats.skippedInaccessibleCount++;
          }
        }
      }
    };

    for (const root of rootPaths) {
      if (this.isCancelled) break;
      try {
        const rootStat = await fs.stat(root);
        if (rootStat.isDirectory()) {
          await processDirectory(root, 0);
        } else if (rootStat.isFile()) {
          // Single file selection
          const { category, isSensitive, sensitiveReason } = this.classifyFile(root, path.basename(root), rootStat.size);
          fileCounter++;
          const normalized = path.resolve(root).replace(/\\/g, '/');
          const driveMatch = normalized.match(/^([a-zA-Z]):\/(.*)$/);
          const archivePath = driveMatch
            ? `FILES/Drive_${driveMatch[1].toUpperCase()}/${driveMatch[2]}`
            : `FILES/Root/${normalized.replace(/^\/+/, '')}`;

          files.push({
            id: `file_${fileCounter}`,
            originalPath: root,
            relativePath: path.basename(root),
            archivePath,
            fileName: path.basename(root),
            extension: path.extname(root).toLowerCase(),
            size: rootStat.size,
            modifiedTime: rootStat.mtime.toISOString(),
            category,
            isSensitive,
            sensitiveReason,
            selected: true,
            isExcluded: false,
          });

          stats.totalFilesFound++;
          stats.totalBytesFound += rootStat.size;
          stats.filesSelected++;
          stats.bytesSelected += rootStat.size;
        }
      } catch {
        inaccessiblePaths.push(root);
        stats.skippedInaccessibleCount++;
      }
    }

    stats.elapsedMs = Date.now() - startTime;
    stats.isScanning = false;

    return {
      files,
      projects: Array.from(projectsMap.values()),
      stats,
      inaccessiblePaths,
    };
  }
}
