import * as os from 'os';
import {
  RestoreManifest,
  FileIntegrityManifest,
  ScannedFile,
  ProjectGroup,
  SystemInfo,
  ProjectType,
} from '../shared/types';

export class ManifestService {
  /**
   * Generates the comprehensive system information report
   */
  public getSystemInfo(): SystemInfo {
    const home = process.env.USERPROFILE || process.env.HOME || '';
    const username = pathBasenameSafe(home) || os.userInfo().username || 'User';

    return {
      os: `${os.type()} ${os.release()} (${os.version ? os.version() : 'Windows'})`,
      platform: process.platform,
      hostname: os.hostname(),
      username,
      architecture: os.arch(),
      repackVersion: '1.4.0',
      scannedAt: new Date().toISOString(),
    };
  }

  /**
   * Creates the authoritative RESTORE_MANIFEST.json object
   */
  public createRestoreManifest(
    archiveTitle: string,
    files: ScannedFile[],
    projects: ProjectGroup[],
    fileHashes: Map<string, string>,
    archiveSizeBytes: number
  ): RestoreManifest {
    const systemInfo = this.getSystemInfo();
    const backupId = `REPACK_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    // Calculate drives summary
    const driveMap = new Map<string, { count: number; bytes: number }>();
    let totalUncompressedBytes = 0;

    const manifestFiles = files.map((file) => {
      totalUncompressedBytes += file.size;

      // Extract drive letter e.g. "C:"
      const driveMatch = file.originalPath.match(/^([a-zA-Z]:)/);
      const driveKey = driveMatch ? driveMatch[1].toUpperCase() : 'UNKNOWN';

      const existing = driveMap.get(driveKey) || { count: 0, bytes: 0 };
      existing.count++;
      existing.bytes += file.size;
      driveMap.set(driveKey, existing);

      const sha256 = fileHashes.get(file.id) || fileHashes.get(file.archivePath) || 'PENDING_VERIFICATION';

      return {
        id: file.id,
        originalPath: file.originalPath,
        archivePath: file.archivePath,
        size: file.size,
        sha256,
        modifiedTime: file.modifiedTime,
        category: file.category,
        projectType: file.projectType,
        isSensitive: file.isSensitive,
        sensitiveReason: file.sensitiveReason,
      };
    });

    const drivesSummary = Array.from(driveMap.entries()).map(([driveLetter, data]) => ({
      driveLetter,
      originalLabel: driveLetter === 'C:' ? 'System Drive' : 'Secondary Drive',
      archivedFileCount: data.count,
      archivedBytes: data.bytes,
    }));

    const projectsSummary = projects.map((proj) => {
      // Find archive root for project
      const sampleFile = files.find((f) => f.projectName === proj.name);
      let archivePath = 'FILES/';
      if (sampleFile) {
        const driveMatch = proj.rootPath.match(/^([a-zA-Z]):\\(.*)$/);
        if (driveMatch) {
          archivePath = `FILES/Drive_${driveMatch[1].toUpperCase()}/${driveMatch[2].replace(/\\/g, '/')}`;
        }
      }

      const prerequisites = this.getProjectPrerequisites(proj.projectType);

      return {
        name: proj.name,
        type: proj.projectType,
        originalRootPath: proj.rootPath,
        archivePath,
        fileCount: proj.fileCount,
        totalBytes: proj.totalSize,
        restorePrerequisites: prerequisites,
      };
    });

    return {
      manifestVersion: '1.4.0',
      repackVersion: '1.4.0',
      createdAt: new Date().toISOString(),
      backupId,
      archiveTitle: archiveTitle || 'REPACK Complete Backup',
      sourceSystem: systemInfo,
      archiveStructure: {
        rootDirectory: 'FILES',
        totalFiles: manifestFiles.length,
        totalUncompressedBytes,
        archiveSizeBytes,
        checksumSha256: '', // populated after archive finalized
      },
      drivesSummary,
      projectsSummary,
      files: manifestFiles,
    };
  }

  /**
   * Creates the FILE_INTEGRITY.json object
   */
  public createFileIntegrityManifest(
    files: ScannedFile[],
    fileHashes: Map<string, string>
  ): FileIntegrityManifest {
    const fileIntegrity: FileIntegrityManifest['fileIntegrity'] = {};
    let totalBytes = 0;

    for (const f of files) {
      totalBytes += f.size;
      const hash = fileHashes.get(f.id) || fileHashes.get(f.archivePath) || '';
      fileIntegrity[f.archivePath] = {
        archivePath: f.archivePath,
        originalPath: f.originalPath,
        size: f.size,
        sha256: hash,
      };
    }

    return {
      version: '1.0.0',
      generatedAt: new Date().toISOString(),
      algorithm: 'sha256',
      totalFiles: files.length,
      totalBytes,
      fileIntegrity,
    };
  }

  /**
   * Generates SYSTEM_REPORT.md
   */
  public generateSystemReport(manifest: RestoreManifest): string {
    const sys = manifest.sourceSystem;
    const mbTotal = (manifest.archiveStructure.totalUncompressedBytes / (1024 * 1024)).toFixed(2);
    const archiveMb = (manifest.archiveStructure.archiveSizeBytes / (1024 * 1024)).toFixed(2);

    return `# REPACK System Environment Report
Generated by REPACK 1.0.0 (Pack Once. Restore Anywhere.)
Backup ID: \`${manifest.backupId}\`
Created: ${manifest.createdAt}

---

## 1. Source Machine Profile
| Property | Value |
| :--- | :--- |
| **Operating System** | ${sys.os} |
| **Platform** | ${sys.platform} |
| **Architecture** | ${sys.architecture} |
| **Machine Hostname** | \`${sys.hostname}\` |
| **Original User Account** | \`${sys.username}\` |
| **REPACK Version** | \`${sys.repackVersion}\` |

---

## 2. Archive Summary
- **Archive Title**: ${manifest.archiveTitle}
- **Total Files Archived**: ${manifest.archiveStructure.totalFiles.toLocaleString()} files
- **Uncompressed Size**: ${mbTotal} MB (${manifest.archiveStructure.totalUncompressedBytes.toLocaleString()} bytes)
- **Compressed Archive Size**: ${archiveMb} MB (${manifest.archiveStructure.archiveSizeBytes.toLocaleString()} bytes)

### Drives Included
| Drive | Classification | Files | Volume (MB) |
| :--- | :--- | :--- | :--- |
${manifest.drivesSummary
  .map(
    (d) =>
      `| \`${d.driveLetter}\` | ${d.originalLabel} | ${d.archivedFileCount.toLocaleString()} | ${(d.archivedBytes / (1024 * 1024)).toFixed(2)} MB |`
  )
  .join('\n')}

---

## 3. Discovered Projects & Workspaces (${manifest.projectsSummary.length})
${
  manifest.projectsSummary.length === 0
    ? '_No multi-file project repositories were specifically indexed; all files are organized under their respective drive structures._'
    : manifest.projectsSummary
        .map(
          (p) => `### ${p.name} (${p.type.toUpperCase()})
- **Original Path**: \`${p.originalRootPath}\`
- **Archived Location**: \`${p.archivePath}\`
- **Files**: ${p.fileCount.toLocaleString()} | **Size**: ${(p.totalBytes / (1024 * 1024)).toFixed(2)} MB
- **Restoration Prerequisites**: ${p.restorePrerequisites?.join(', ') || 'Standard runtime environment'}
`
        )
        .join('\n')
}

---

## 4. Sensitive Files Notice
This archive may contain sensitive configuration credentials (.env files, SSH keys, certificates).
Please ensure this archive is stored securely on encrypted drives or protected cloud storage.
`;
  }

  /**
   * Generates RESTORE_INSTRUCTIONS.md for human administrators
   */
  public generateHumanInstructions(manifest: RestoreManifest): string {
    return `# REPACK — Human Restoration Guide
**Tagline: Pack Once. Restore Anywhere.**

This archive contains a complete, verified snapshot of your files, projects, configurations, and directory structures.

---

## Quick Method 1: Using the REPACK Desktop App (Recommended)
1. Open the **REPACK** desktop application on your new or reset computer.
2. Navigate to the **Restore Studio** tab.
3. Drag and drop this \`.zip\` archive into the application window (or click "Browse Archive").
4. Review the detected drives, user profile differences, and conflict resolution preferences.
5. Click **Verify Integrity & Restore**. REPACK will safely place every file into its original location or a custom target folder of your choice!

---

## Quick Method 2: AI-Assisted Restoration
If you are working with an AI assistant (such as ChatGPT, Claude, Gemini, Copilot, or Cursor):
1. Extract this ZIP archive to a folder.
2. Provide the file \`AI_RESTORE_PROMPT.md\` to your AI assistant.
3. The AI will parse \`RESTORE_MANIFEST.json\`, inspect your current environment, adjust for new drive letters or usernames, and generate or execute exact restoration commands for you!

---

## Quick Method 3: Manual Command-Line Restoration (PowerShell)
To manually unpack and restore files to their original locations using Windows PowerShell:

\`\`\`powershell
# 1. Unzip this backup into a temporary directory
Expand-Archive -Path "MY_REPACK_BACKUP.zip" -DestinationPath "$env:TEMP\\REPACK_RESTORE"

# 2. View files in FILES directory
Get-ChildItem -Path "$env:TEMP\\REPACK_RESTORE\\FILES" -Recurse

# 3. For Drive_C files, copy them back to C:\\
# Example:
# Copy-Item -Path "$env:TEMP\\REPACK_RESTORE\\FILES\\Drive_C\\Users\\..." -Destination "C:\\Users\\..." -Recurse -Force
\`\`\`

---

## Integrity & Verification
Every file in this backup has a precomputed SHA-256 hash recorded in \`FILE_INTEGRITY.json\`.
To verify any restored file's integrity:
\`\`\`powershell
Get-FileHash -Path "C:\\Path\\To\\RestoredFile.ext" -Algorithm SHA256
\`\`\`
Compare the resulting hash against the entry in \`FILE_INTEGRITY.json\`.
`;
  }

  /**
   * Returns suggested runtime tools for project types
   */
  private getProjectPrerequisites(type: ProjectType): string[] {
    switch (type) {
      case 'node':
        return ['Node.js (LTS)', 'npm / pnpm / yarn'];
      case 'rust':
        return ['Rust toolchain (rustc, cargo)'];
      case 'python':
        return ['Python 3.x', 'pip / virtualenv'];
      case 'dotnet':
        return ['.NET SDK'];
      case 'go':
        return ['Go toolchain (go 1.20+)'];
      case 'flutter':
        return ['Flutter SDK', 'Android SDK / Chrome'];
      case 'java':
        return ['JDK 17 or 21', 'Maven / Gradle'];
      case 'docker':
        return ['Docker Desktop'];
      default:
        return ['Standard file viewer'];
    }
  }
}

function pathBasenameSafe(p: string): string {
  const parts = p.replace(/\\/g, '/').split('/').filter(Boolean);
  return parts.length > 0 ? parts[parts.length - 1] : '';
}
