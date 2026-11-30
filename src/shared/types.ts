export type FileCategory =
  | 'project'
  | 'config'
  | 'document'
  | 'media'
  | 'source'
  | 'sensitive'
  | 'archive'
  | 'other';

export type ProjectType =
  | 'node'
  | 'rust'
  | 'python'
  | 'dotnet'
  | 'go'
  | 'flutter'
  | 'java'
  | 'cpp'
  | 'web'
  | 'docker'
  | 'git'
  | 'generic';

export interface DriveInfo {
  letter: string;
  label: string;
  totalBytes: number;
  freeBytes: number;
  usedBytes: number;
  isSystem: boolean;
}

export interface ScannedFile {
  id: string;
  originalPath: string;
  relativePath: string;
  archivePath: string;
  fileName: string;
  extension: string;
  size: number;
  modifiedTime: string;
  category: FileCategory;
  projectType?: ProjectType;
  projectName?: string;
  isSensitive: boolean;
  sensitiveReason?: string;
  selected: boolean;
  isExcluded: boolean;
  excludeReason?: string;
}

export interface ProjectGroup {
  id: string;
  name: string;
  rootPath: string;
  projectType: ProjectType;
  fileCount: number;
  totalSize: number;
  hasGit: boolean;
  hasSensitive: boolean;
  selected: boolean;
}

export interface ScanStats {
  totalFilesFound: number;
  totalBytesFound: number;
  filesSelected: number;
  bytesSelected: number;
  projectsFound: number;
  sensitiveFilesFound: number;
  skippedInaccessibleCount: number;
  elapsedMs: number;
  isScanning: boolean;
  currentDirectory?: string;
}

export interface SystemInfo {
  os: string;
  platform: string;
  hostname: string;
  username: string;
  architecture: string;
  repackVersion: string;
  scannedAt: string;
}

export interface RestoreManifest {
  manifestVersion: string;
  repackVersion: string;
  createdAt: string;
  backupId: string;
  archiveTitle: string;
  sourceSystem: SystemInfo;
  archiveStructure: {
    rootDirectory: string;
    totalFiles: number;
    totalUncompressedBytes: number;
    archiveSizeBytes: number;
    checksumSha256: string;
  };
  drivesSummary: Array<{
    driveLetter: string;
    originalLabel: string;
    archivedFileCount: number;
    archivedBytes: number;
  }>;
  projectsSummary: Array<{
    name: string;
    type: ProjectType;
    originalRootPath: string;
    archivePath: string;
    fileCount: number;
    totalBytes: number;
    restorePrerequisites?: string[];
  }>;
  files: Array<{
    id: string;
    originalPath: string;
    archivePath: string;
    size: number;
    sha256: string;
    modifiedTime: string;
    category: FileCategory;
    projectType?: ProjectType;
    isSensitive?: boolean;
    sensitiveReason?: string;
  }>;
}

export interface FileIntegrityRecord {
  archivePath: string;
  originalPath: string;
  size: number;
  sha256: string;
}

export interface FileIntegrityManifest {
  version: string;
  generatedAt: string;
  algorithm: 'sha256';
  totalFiles: number;
  totalBytes: number;
  fileIntegrity: Record<string, FileIntegrityRecord>;
}

export interface PackageOptions {
  archiveName: string;
  outputDirectory: string;
  compressionLevel: number; // 0 - 9
  includeAiRestorePrompt: boolean;
  includeSystemReport: boolean;
  includeFileIntegrity: boolean;
  includeHumanInstructions: boolean;
  excludePatterns: string[];
}

export interface PackageProgress {
  phase: 'idle' | 'preparing' | 'indexing' | 'compressing' | 'verifying' | 'finalizing' | 'completed' | 'cancelled' | 'error';
  currentFile: string;
  filesProcessed: number;
  totalFiles: number;
  bytesProcessed: number;
  totalBytes: number;
  percent: number;
  speedBps: number;
  estimatedTimeRemainingSec: number;
  elapsedSec: number;
  error?: string;
  outputFilePath?: string;
  archiveSizeBytes?: number;
}

export type ConflictStrategy = 'skip' | 'overwrite' | 'keep_newer' | 'rename';

export interface RestoreOptions {
  archivePath: string;
  destinationMode: 'original' | 'mapped' | 'custom';
  customDestinationRoot?: string;
  driveMappings: Record<string, string>; // original drive letter e.g. "D:" -> mapped "E:"
  userProfileMapping?: { originalUser: string; targetUser: string };
  conflictStrategy: ConflictStrategy;
  verifyIntegrityBeforeRestore: boolean;
  dryRun: boolean;
  selectedFileIds?: string[]; // if user selected subset of files to restore
}

export interface RestoreConflict {
  originalPath: string;
  resolvedPath: string;
  archivePath: string;
  existingSize: number;
  newSize: number;
  existingModified: string;
  newModified: string;
  actionTaken: 'skipped' | 'overwritten' | 'renamed' | 'pending';
}

export interface RestoreProgress {
  phase: 'idle' | 'validating' | 'inspecting' | 'verifying_hashes' | 'restoring' | 'completed' | 'cancelled' | 'error';
  currentFile: string;
  filesRestored: number;
  filesSkipped: number;
  filesFailed: number;
  totalFiles: number;
  bytesRestored: number;
  totalBytes: number;
  percent: number;
  speedBps: number;
  elapsedSec: number;
  estimatedTimeRemainingSec: number;
  error?: string;
  conflicts: RestoreConflict[];
  auditReportPath?: string;
}

export interface RestorationReport {
  timestamp: string;
  archivePath: string;
  destinationMode: string;
  conflictStrategy: ConflictStrategy;
  totalFilesAttempted: number;
  totalFilesRestored: number;
  totalFilesSkipped: number;
  totalFilesFailed: number;
  totalBytesRestored: number;
  elapsedDurationSec: number;
  integrityVerified: boolean;
  integrityErrors: string[];
  conflicts: RestoreConflict[];
  errors: Array<{ path: string; error: string }>;
}
