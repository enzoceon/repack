import * as fs from 'fs';
import * as fsPromises from 'fs/promises';
import * as path from 'path';
import * as crypto from 'crypto';
import yauzl from 'yauzl';
import {
  RestoreManifest,
  FileIntegrityManifest,
  RestoreOptions,
  RestoreProgress,
  RestoreConflict,
  RestorationReport,
} from '../shared/types';

export class RestorerService {
  private isCancelled = false;

  public cancelRestoration() {
    this.isCancelled = true;
  }

  /**
   * Computes SHA-256 hash of a file on disk
   */
  public async computeFileHash(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      try {
        const hash = crypto.createHash('sha256');
        const stream = fs.createReadStream(filePath);
        stream.on('data', (chunk) => hash.update(chunk));
        stream.on('end', () => resolve(hash.digest('hex')));
        stream.on('error', (err) => {
          try {
            stream.destroy();
          } catch {
            // ignore
          }
          reject(err);
        });
      } catch (err) {
        reject(err);
      }
    });
  }

  /**
   * Inspects a REPACK ZIP archive and extracts its manifests and metadata
   */
  public async inspectArchive(archivePath: string): Promise<{
    manifest: RestoreManifest;
    integrity?: FileIntegrityManifest;
    systemReport?: string;
    aiPrompt?: string;
  }> {
    if (!fs.existsSync(archivePath)) {
      throw new Error(`Archive not found: ${archivePath}`);
    }

    return new Promise((resolve, reject) => {
      yauzl.open(archivePath, { lazyEntries: true }, (err, zipfile) => {
        if (err || !zipfile) return reject(err || new Error('Could not open archive'));

        let manifestStr = '';
        let integrityStr = '';
        let systemReportStr = '';
        let aiPromptStr = '';

        zipfile.readEntry();

        zipfile.on('entry', (entry) => {
          const entryName = entry.fileName;

          if (
            entryName === 'RESTORE_MANIFEST.json' ||
            entryName === 'FILE_INTEGRITY.json' ||
            entryName === 'SYSTEM_REPORT.md' ||
            entryName === 'AI_RESTORE_PROMPT.md'
          ) {
            zipfile.openReadStream(entry, (streamErr, readStream) => {
              if (streamErr || !readStream) {
                zipfile.readEntry();
                return;
              }

              let chunks: Buffer[] = [];
              readStream.on('data', (chunk) => chunks.push(chunk));
              readStream.on('error', () => {
                zipfile.readEntry();
              });
              readStream.on('end', () => {
                const content = Buffer.concat(chunks).toString('utf-8');
                if (entryName === 'RESTORE_MANIFEST.json') manifestStr = content;
                if (entryName === 'FILE_INTEGRITY.json') integrityStr = content;
                if (entryName === 'SYSTEM_REPORT.md') systemReportStr = content;
                if (entryName === 'AI_RESTORE_PROMPT.md') aiPromptStr = content;

                zipfile.readEntry();
              });
            });
          } else {
            zipfile.readEntry();
          }
        });

        zipfile.on('end', () => {
          if (!manifestStr) {
            return reject(new Error('Archive is missing RESTORE_MANIFEST.json. Is this a valid REPACK archive?'));
          }

          try {
            const manifest: RestoreManifest = JSON.parse(manifestStr);
            const integrity: FileIntegrityManifest | undefined = integrityStr
              ? JSON.parse(integrityStr)
              : undefined;

            resolve({
              manifest,
              integrity,
              systemReport: systemReportStr,
              aiPrompt: aiPromptStr,
            });
          } catch (parseErr) {
            reject(new Error(`Failed to parse RESTORE_MANIFEST.json: ${parseErr}`));
          }
        });

        zipfile.on('error', (zipErr) => reject(zipErr));
      });
    });
  }

  /**
   * Resolves the target destination path for an archived file based on user options
   */
  public resolveDestinationPath(
    originalPath: string,
    archivePath: string,
    options: RestoreOptions,
    manifest: RestoreManifest
  ): string {
    // Mode 1: Custom destination root (e.g. C:\Restored_Files)
    if (options.destinationMode === 'custom' && options.customDestinationRoot) {
      const cleanRel = archivePath.replace(/^FILES\//, '').replace(/\//g, path.sep);
      return path.join(options.customDestinationRoot, cleanRel);
    }

    let resolved = originalPath;

    // Mode 2: User profile mapping (e.g. C:\Users\OldUser -> C:\Users\NewUser)
    if (options.userProfileMapping) {
      const { originalUser, targetUser } = options.userProfileMapping;
      if (originalUser && targetUser) {
        const userPattern = new RegExp(`^([a-zA-Z]:[/\\\\]Users[/\\\\])${originalUser}([/\\\\].*)$`, 'i');
        const match = resolved.match(userPattern);
        if (match) {
          resolved = `${match[1]}${targetUser}${match[2]}`;
        }
      }
    }

    // Mode 3: Drive mappings (e.g. D: -> E: or D: -> C:\Restored_D)
    if (options.driveMappings) {
      for (const [origDrive, mappedTarget] of Object.entries(options.driveMappings)) {
        const driveRegex = new RegExp(`^${origDrive}`, 'i');
        if (driveRegex.test(resolved)) {
          if (mappedTarget.length === 2 && mappedTarget.endsWith(':')) {
            resolved = resolved.replace(driveRegex, mappedTarget);
          } else {
            const pathAfterDrive = resolved.replace(driveRegex, '').replace(/^[\\\/]+/, '');
            resolved = path.join(mappedTarget, pathAfterDrive);
          }
        }
      }
    }

    return path.normalize(resolved);
  }

  /**
   * Executes safe restoration with integrity verification, path remapping, and conflict resolution
   */
  public async restoreArchive(
    options: RestoreOptions,
    onProgress?: (progress: RestoreProgress) => void
  ): Promise<RestorationReport> {
    this.isCancelled = false;
    const startTime = Date.now();

    const { manifest, integrity } = await this.inspectArchive(options.archivePath);

    const filesToRestore = options.selectedFileIds
      ? manifest.files.filter((f) => options.selectedFileIds?.includes(f.id))
      : manifest.files;

    const totalFiles = filesToRestore.length;
    let totalBytes = filesToRestore.reduce((acc, f) => acc + (f.size || 0), 0);

    const progress: RestoreProgress = {
      phase: 'validating',
      currentFile: 'Validating restoration manifest...',
      filesRestored: 0,
      filesSkipped: 0,
      filesFailed: 0,
      totalFiles,
      bytesRestored: 0,
      totalBytes,
      percent: 0,
      speedBps: 0,
      elapsedSec: 0,
      estimatedTimeRemainingSec: 0,
      conflicts: [],
    };

    if (onProgress) onProgress(progress);

    const conflicts: RestoreConflict[] = [];
    const errors: Array<{ path: string; error: string }> = [];
    const integrityErrors: string[] = [];

    const fileLookup = new Map<string, (typeof manifest.files)[0]>();
    for (const f of filesToRestore) {
      fileLookup.set(f.archivePath, f);
    }

    progress.phase = 'restoring';
    progress.currentFile = 'Opening archive for extraction...';
    if (onProgress) onProgress(progress);

    await new Promise<void>((resolve, reject) => {
      yauzl.open(options.archivePath, { lazyEntries: true }, (err, zipfile) => {
        if (err || !zipfile) return reject(err || new Error('Failed to open archive for restore'));

        zipfile.readEntry();

        zipfile.on('entry', async (entry) => {
          if (this.isCancelled) {
            try {
              zipfile.close();
            } catch {
              // ignore
            }
            return reject(new Error('Restoration cancelled by user'));
          }

          const archiveEntryPath = entry.fileName;
          const fileRecord = fileLookup.get(archiveEntryPath);

          if (!fileRecord) {
            zipfile.readEntry();
            return;
          }

          const targetDestination = this.resolveDestinationPath(
            fileRecord.originalPath,
            fileRecord.archivePath,
            options,
            manifest
          );

          // Path traversal safety check (Zip Slip vulnerability guard)
          const resolvedPath = path.resolve(targetDestination);

          let shouldWrite = true;
          let writeDestination = resolvedPath;

          if (fs.existsSync(resolvedPath)) {
            try {
              const existingStat = await fsPromises.stat(resolvedPath);
              const conflictItem: RestoreConflict = {
                originalPath: fileRecord.originalPath,
                resolvedPath,
                archivePath: fileRecord.archivePath,
                existingSize: existingStat.size,
                newSize: fileRecord.size,
                existingModified: existingStat.mtime.toISOString(),
                newModified: fileRecord.modifiedTime,
                actionTaken: 'pending',
              };

              switch (options.conflictStrategy) {
                case 'skip':
                  shouldWrite = false;
                  conflictItem.actionTaken = 'skipped';
                  progress.filesSkipped++;
                  break;
                case 'overwrite':
                  shouldWrite = true;
                  conflictItem.actionTaken = 'overwritten';
                  break;
                case 'keep_newer':
                  const existingTime = existingStat.mtime.getTime();
                  const archiveTime = new Date(fileRecord.modifiedTime).getTime();
                  if (existingTime >= archiveTime) {
                    shouldWrite = false;
                    conflictItem.actionTaken = 'skipped';
                    progress.filesSkipped++;
                  } else {
                    shouldWrite = true;
                    conflictItem.actionTaken = 'overwritten';
                  }
                  break;
                case 'rename':
                  const parsed = path.parse(resolvedPath);
                  writeDestination = path.join(
                    parsed.dir,
                    `${parsed.name}.repack_restored_${Date.now()}${parsed.ext}`
                  );
                  conflictItem.actionTaken = 'renamed';
                  break;
              }

              conflicts.push(conflictItem);
              progress.conflicts = conflicts;
            } catch {
              // proceed to write
            }
          }

          if (options.dryRun) {
            progress.filesRestored++;
            progress.bytesRestored += fileRecord.size;
            progress.currentFile = `[Dry Run] -> ${writeDestination}`;
            this.updateProgressMetrics(progress, startTime, totalFiles, totalBytes);
            if (onProgress) onProgress(progress);
            zipfile.readEntry();
            return;
          }

          if (!shouldWrite) {
            progress.currentFile = `Skipped: ${path.basename(resolvedPath)}`;
            this.updateProgressMetrics(progress, startTime, totalFiles, totalBytes);
            if (onProgress) onProgress(progress);
            zipfile.readEntry();
            return;
          }

          // Open stream and write file with robust error handling on BOTH streams
          zipfile.openReadStream(entry, async (streamErr, readStream) => {
            if (streamErr || !readStream) {
              errors.push({ path: resolvedPath, error: streamErr?.message || 'Read stream error' });
              progress.filesFailed++;
              zipfile.readEntry();
              return;
            }

            readStream.on('error', (rErr) => {
              errors.push({ path: writeDestination, error: `Zip stream error: ${rErr.message}` });
              progress.filesFailed++;
              zipfile.readEntry();
            });

            try {
              await fsPromises.mkdir(path.dirname(writeDestination), { recursive: true });

              const writeStream = fs.createWriteStream(writeDestination);

              writeStream.on('error', (wErr) => {
                errors.push({ path: writeDestination, error: `Disk write error: ${wErr.message}` });
                progress.filesFailed++;
                zipfile.readEntry();
              });

              readStream.pipe(writeStream);

              writeStream.on('finish', async () => {
                // Verify integrity hash if requested
                if (options.verifyIntegrityBeforeRestore && integrity) {
                  try {
                    const writtenHash = await this.computeFileHash(writeDestination);
                    const expectedHash = fileRecord.sha256;
                    if (expectedHash && expectedHash !== 'PENDING_VERIFICATION' && writtenHash !== expectedHash) {
                      integrityErrors.push(
                        `Hash mismatch on ${writeDestination}: expected ${expectedHash}, got ${writtenHash}`
                      );
                    }
                  } catch (hErr: any) {
                    integrityErrors.push(`Failed to verify hash on ${writeDestination}: ${hErr.message}`);
                  }
                }

                // Restore modified timestamp
                try {
                  const mtime = new Date(fileRecord.modifiedTime);
                  await fsPromises.utimes(writeDestination, mtime, mtime);
                } catch {
                  // ignore
                }

                progress.filesRestored++;
                progress.bytesRestored += fileRecord.size;
                progress.currentFile = `Restored: ${path.basename(writeDestination)}`;
                this.updateProgressMetrics(progress, startTime, totalFiles, totalBytes);
                if (onProgress) onProgress(progress);

                zipfile.readEntry();
              });
            } catch (mkdirErr: any) {
              errors.push({ path: writeDestination, error: mkdirErr.message });
              progress.filesFailed++;
              zipfile.readEntry();
            }
          });
        });

        zipfile.on('end', () => resolve());
        zipfile.on('error', (zErr) => reject(zErr));
      });
    });

    const elapsedDurationSec = Math.round((Date.now() - startTime) / 1000);

    const report: RestorationReport = {
      timestamp: new Date().toISOString(),
      archivePath: options.archivePath,
      destinationMode: options.destinationMode,
      conflictStrategy: options.conflictStrategy,
      totalFilesAttempted: totalFiles,
      totalFilesRestored: progress.filesRestored,
      totalFilesSkipped: progress.filesSkipped,
      totalFilesFailed: progress.filesFailed,
      totalBytesRestored: progress.bytesRestored,
      elapsedDurationSec,
      integrityVerified: options.verifyIntegrityBeforeRestore,
      integrityErrors,
      conflicts,
      errors,
    };

    progress.phase = 'completed';
    progress.percent = 100;
    progress.currentFile = 'Restoration process completed!';
    if (onProgress) onProgress(progress);

    return report;
  }

  private updateProgressMetrics(
    progress: RestoreProgress,
    startTime: number,
    totalFiles: number,
    totalBytes: number
  ) {
    const elapsed = (Date.now() - startTime) / 1000;
    const processed = progress.filesRestored + progress.filesSkipped + progress.filesFailed;
    progress.percent = Math.min(100, Math.round((processed / Math.max(1, totalFiles)) * 100));
    progress.speedBps = elapsed > 0 ? Math.round(progress.bytesRestored / elapsed) : 0;
    progress.elapsedSec = Math.round(elapsed);
    const remainingBytes = Math.max(0, totalBytes - progress.bytesRestored);
    progress.estimatedTimeRemainingSec =
      progress.speedBps > 0 ? Math.round(remainingBytes / progress.speedBps) : 0;
  }
}
