import * as fs from 'fs';
import * as fsPromises from 'fs/promises';
import * as path from 'path';
import * as crypto from 'crypto';
import archiver from 'archiver';
import {
  ScannedFile,
  ProjectGroup,
  PackageOptions,
  PackageProgress,
  RestoreManifest,
} from '../shared/types';
import { ManifestService } from './manifest';
import { AiPromptBuilder } from './aiPromptBuilder';

export class PackagerService {
  private manifestService = new ManifestService();
  private aiPromptBuilder = new AiPromptBuilder();
  private isCancelled = false;
  private currentArchive: archiver.Archiver | null = null;
  private currentOutputStream: fs.WriteStream | null = null;
  private partialOutputPath: string | null = null;

  public cancelPackaging() {
    this.isCancelled = true;
    if (this.currentArchive) {
      try {
        this.currentArchive.abort();
      } catch {
        // ignore
      }
    }
    if (this.currentOutputStream) {
      try {
        this.currentOutputStream.destroy();
      } catch {
        // ignore
      }
    }
    if (this.partialOutputPath) {
      try {
        if (fs.existsSync(this.partialOutputPath)) {
          fs.unlinkSync(this.partialOutputPath);
        }
      } catch {
        // ignore
      }
    }
  }

  /**
   * Computes SHA-256 of a file using streaming I/O with resilient error handling
   */
  public async computeFileHash(filePath: string): Promise<string> {
    return new Promise((resolve) => {
      try {
        if (!fs.existsSync(filePath)) {
          return resolve('FILE_NOT_FOUND');
        }
        const hash = crypto.createHash('sha256');
        const stream = fs.createReadStream(filePath);
        stream.on('data', (chunk) => hash.update(chunk));
        stream.on('end', () => resolve(hash.digest('hex')));
        stream.on('error', () => {
          try {
            stream.destroy();
          } catch {
            // ignore
          }
          resolve('UNREADABLE_FILE');
        });
      } catch {
        resolve('HASH_ERROR');
      }
    });
  }

  /**
   * Creates the final portable ZIP archive with real-time progress reporting & crash prevention
   */
  public async createPackage(
    filesToPackage: ScannedFile[],
    projects: ProjectGroup[],
    options: PackageOptions,
    onProgress?: (progress: PackageProgress) => void
  ): Promise<{
    outputPath: string;
    archiveSizeBytes: number;
    manifest: RestoreManifest;
  }> {
    this.isCancelled = false;
    const startTime = Date.now();
    let lastProgressTime = 0;
    const totalFiles = filesToPackage.length;
    const totalBytes = filesToPackage.reduce((acc, f) => acc + (f.size || 0), 0);

    const safeArchiveName = options.archiveName.endsWith('.zip')
      ? options.archiveName
      : `${options.archiveName}.zip`;

    const finalOutputPath = path.join(options.outputDirectory, safeArchiveName);
    const tempOutputPath = `${finalOutputPath}.tmp_${Date.now()}`;
    this.partialOutputPath = tempOutputPath;

    // Ensure output directory exists safely
    await fsPromises.mkdir(options.outputDirectory, { recursive: true });

    const progress: PackageProgress = {
      phase: 'preparing',
      currentFile: 'Initializing packaging engine...',
      filesProcessed: 0,
      totalFiles,
      bytesProcessed: 0,
      totalBytes,
      percent: 0,
      speedBps: 0,
      estimatedTimeRemainingSec: 0,
      elapsedSec: 0,
    };

    if (onProgress) onProgress(progress);

    // Phase 1: Precompute file hashes & verify readability
    progress.phase = 'indexing';
    progress.currentFile = 'Computing cryptographic integrity hashes...';
    if (onProgress) onProgress(progress);

    const fileHashes = new Map<string, string>();
    let hashedBytes = 0;

    for (let i = 0; i < filesToPackage.length; i++) {
      if (this.isCancelled) {
        throw new Error('Packaging cancelled by user');
      }

      const file = filesToPackage[i];
      const hash = await this.computeFileHash(file.originalPath);
      fileHashes.set(file.id, hash);
      fileHashes.set(file.archivePath, hash);

      hashedBytes += file.size || 0;

      // Throttle progress updates to ~60ms
      const now = Date.now();
      if (now - lastProgressTime >= 60 || i === filesToPackage.length - 1) {
        lastProgressTime = now;
        const elapsed = (now - startTime) / 1000;
        progress.filesProcessed = i + 1;
        progress.bytesProcessed = hashedBytes;
        progress.currentFile = `Hashing: ${file.fileName}`;
        progress.percent = Math.round(((i + 1) / (Math.max(1, totalFiles) * 2)) * 100); // 0-50%
        progress.speedBps = elapsed > 0 ? Math.round(hashedBytes / elapsed) : 0;
        progress.elapsedSec = Math.round(elapsed);
        if (onProgress) onProgress(progress);
      }
    }

    // Phase 2: Generate Metadata Manifests
    const dummyManifest = this.manifestService.createRestoreManifest(
      options.archiveName,
      filesToPackage,
      projects,
      fileHashes,
      0
    );

    const manifestJson = JSON.stringify(dummyManifest, null, 2);
    const fileIntegrityJson = JSON.stringify(
      this.manifestService.createFileIntegrityManifest(filesToPackage, fileHashes),
      null,
      2
    );
    const systemReportMd = this.manifestService.generateSystemReport(dummyManifest);
    const humanInstructionsMd = this.manifestService.generateHumanInstructions(dummyManifest);
    const aiRestorePromptMd = this.aiPromptBuilder.generateAiPrompt(dummyManifest);

    // Phase 3: Streaming ZIP compression
    progress.phase = 'compressing';
    progress.currentFile = 'Starting streaming ZIP compression...';
    if (onProgress) onProgress(progress);

    const outputStream = fs.createWriteStream(tempOutputPath);
    this.currentOutputStream = outputStream;

    const archive = archiver('zip', {
      zlib: { level: Math.min(9, Math.max(0, options.compressionLevel || 6)) },
      forceLocalTime: true,
    });
    this.currentArchive = archive;

    let compressedBytesProcessed = 0;
    const compressionStartTime = Date.now();

    const archivePromise = new Promise<{ archiveSizeBytes: number }>((resolve, reject) => {
      outputStream.on('close', () => {
        const finalSize = archive.pointer();
        resolve({ archiveSizeBytes: finalSize });
      });

      outputStream.on('error', (err) => reject(err));
      archive.on('error', (err) => reject(err));
      archive.on('warning', (err) => {
        console.warn(`[REPACK Archive Warning]: ${err.message}`);
        // Do not fail the whole packaging on minor warnings
      });

      archive.on('entry', (entry) => {
        if (entry.name.startsWith('FILES/')) {
          compressedBytesProcessed += entry.stats?.size || 0;
        }
      });
    });

    archive.pipe(outputStream);

    // Add metadata files to archive root
    if (options.includeAiRestorePrompt) {
      archive.append(aiRestorePromptMd, { name: 'AI_RESTORE_PROMPT.md' });
    }
    archive.append(manifestJson, { name: 'RESTORE_MANIFEST.json' });
    if (options.includeFileIntegrity) {
      archive.append(fileIntegrityJson, { name: 'FILE_INTEGRITY.json' });
    }
    if (options.includeSystemReport) {
      archive.append(systemReportMd, { name: 'SYSTEM_REPORT.md' });
    }
    if (options.includeHumanInstructions) {
      archive.append(humanInstructionsMd, { name: 'RESTORE_INSTRUCTIONS.md' });
    }

    // Add files to FILES/ directory safely
    for (let i = 0; i < filesToPackage.length; i++) {
      if (this.isCancelled) {
        throw new Error('Packaging cancelled by user');
      }

      const file = filesToPackage[i];

      try {
        if (fs.existsSync(file.originalPath)) {
          archive.file(file.originalPath, { name: file.archivePath });
        } else {
          console.warn(`File disappeared before packaging: ${file.originalPath}`);
        }
      } catch (err: any) {
        console.warn(`Could not add file ${file.originalPath}: ${err.message}`);
      }

      // Update progress with throttling
      const now = Date.now();
      if (now - lastProgressTime >= 60 || i === filesToPackage.length - 1) {
        lastProgressTime = now;
        const elapsed = (now - compressionStartTime) / 1000;
        const currentPercent = 50 + Math.round(((i + 1) / Math.max(1, totalFiles)) * 45); // 50-95%
        progress.filesProcessed = i + 1;
        progress.bytesProcessed = compressedBytesProcessed;
        progress.currentFile = `Packaging: ${file.fileName}`;
        progress.percent = Math.min(95, currentPercent);
        progress.speedBps = elapsed > 0 ? Math.round(compressedBytesProcessed / elapsed) : 0;
        progress.elapsedSec = Math.round((now - startTime) / 1000);
        const remainingBytes = Math.max(0, totalBytes - compressedBytesProcessed);
        progress.estimatedTimeRemainingSec =
          progress.speedBps > 0 ? Math.round(remainingBytes / progress.speedBps) : 0;

        if (onProgress) onProgress(progress);
      }
    }

    // Finalize archive
    progress.phase = 'finalizing';
    progress.currentFile = 'Finalizing portable ZIP archive...';
    if (onProgress) onProgress(progress);

    await archive.finalize();
    const { archiveSizeBytes } = await archivePromise;

    // Atomically rename temp file to final output path
    try {
      if (fs.existsSync(finalOutputPath)) {
        await fsPromises.unlink(finalOutputPath);
      }
      await fsPromises.rename(tempOutputPath, finalOutputPath);
      this.partialOutputPath = null;
    } catch (renameErr) {
      // Fallback: copy and delete
      await fsPromises.copyFile(tempOutputPath, finalOutputPath);
      await fsPromises.unlink(tempOutputPath).catch(() => {});
      this.partialOutputPath = null;
    }

    // Compute archive overall sha256 checksum
    const archiveChecksum = await this.computeFileHash(finalOutputPath);
    dummyManifest.archiveStructure.archiveSizeBytes = archiveSizeBytes;
    dummyManifest.archiveStructure.checksumSha256 = archiveChecksum;

    progress.phase = 'completed';
    progress.currentFile = 'Archive created successfully!';
    progress.percent = 100;
    progress.archiveSizeBytes = archiveSizeBytes;
    progress.outputFilePath = finalOutputPath;
    progress.elapsedSec = Math.round((Date.now() - startTime) / 1000);
    progress.estimatedTimeRemainingSec = 0;
    if (onProgress) onProgress(progress);

    return {
      outputPath: finalOutputPath,
      archiveSizeBytes,
      manifest: dummyManifest,
    };
  }
}
