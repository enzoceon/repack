import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { ScannerService } from '../main/scanner';
import { ManifestService } from '../main/manifest';
import { AiPromptBuilder } from '../main/aiPromptBuilder';
import { PackagerService } from '../main/packager';
import { RestorerService } from '../main/restorer';
import { ScannedFile, ProjectGroup } from '../shared/types';

describe('REPACK Core System Tests', () => {
  const scanner = new ScannerService();
  const manifestService = new ManifestService();
  const aiPromptBuilder = new AiPromptBuilder();
  const packager = new PackagerService();
  const restorer = new RestorerService();

  let testDir: string;
  let restoreDir: string;

  beforeEach(() => {
    testDir = path.join(os.tmpdir(), `repack_test_src_${Date.now()}`);
    restoreDir = path.join(os.tmpdir(), `repack_test_dest_${Date.now()}`);

    fs.mkdirSync(testDir, { recursive: true });
    fs.mkdirSync(restoreDir, { recursive: true });

    // Create realistic sample project structure
    fs.writeFileSync(path.join(testDir, 'package.json'), JSON.stringify({ name: 'test-app', version: '1.0.0' }));
    fs.writeFileSync(path.join(testDir, '.env'), 'DATABASE_URL=postgres://localhost:5432/db\nAPI_KEY=secret_key_123');
    fs.writeFileSync(path.join(testDir, 'README.md'), '# Test Application\nPreserve this documentation.');

    const srcDir = path.join(testDir, 'src');
    fs.mkdirSync(srcDir, { recursive: true });
    fs.writeFileSync(path.join(srcDir, 'index.ts'), 'console.log("Hello REPACK Production");');
    fs.writeFileSync(path.join(srcDir, 'config.json'), '{"port": 8080}');
  });

  afterEach(() => {
    try {
      if (fs.existsSync(testDir)) fs.rmSync(testDir, { recursive: true, force: true });
      if (fs.existsSync(restoreDir)) fs.rmSync(restoreDir, { recursive: true, force: true });
    } catch {
      // ignore
    }
  });

  it('1. Scanner classifies files and detects sensitive secrets accurately', () => {
    const envClass = scanner.classifyFile(path.join(testDir, '.env'), '.env', 100);
    expect(envClass.isSensitive).toBe(true);
    expect(envClass.category).toBe('sensitive');

    const tsClass = scanner.classifyFile(path.join(testDir, 'src', 'index.ts'), 'index.ts', 200);
    expect(tsClass.isSensitive).toBe(false);
    expect(tsClass.category).toBe('source');

    const docClass = scanner.classifyFile(path.join(testDir, 'README.md'), 'README.md', 50);
    expect(docClass.category).toBe('document');
  });

  it('2. Scanner identifies project types correctly', () => {
    const files = new Set(['package.json', 'src', 'node_modules']);
    const type = scanner.detectProjectType(testDir, files);
    expect(type).toBe('node');

    const rustFiles = new Set(['Cargo.toml', 'src']);
    expect(scanner.detectProjectType(testDir, rustFiles)).toBe('rust');

    const pythonFiles = new Set(['requirements.txt', 'main.py']);
    expect(scanner.detectProjectType(testDir, pythonFiles)).toBe('python');
  });

  it('3. Scanner scans test directory without blocking or throwing', async () => {
    const result = await scanner.scanPaths([testDir], { ignoreHeavyDirs: true });
    expect(result.files.length).toBeGreaterThanOrEqual(5);
    expect(result.projects.length).toBe(1);
    expect(result.projects[0].name).toBe(path.basename(testDir));
    expect(result.stats.sensitiveFilesFound).toBeGreaterThanOrEqual(1);
  });

  it('4. Manifest and AI Prompt builder produce valid authoritative documentation', async () => {
    const scanResult = await scanner.scanPaths([testDir]);
    const hashes = new Map<string, string>();
    for (const f of scanResult.files) {
      hashes.set(f.id, 'mock_sha256_hash_123');
      hashes.set(f.archivePath, 'mock_sha256_hash_123');
    }

    const manifest = manifestService.createRestoreManifest(
      'Test Backup',
      scanResult.files,
      scanResult.projects,
      hashes,
      1024
    );

    expect(manifest.manifestVersion).toBe('1.4.0');
    expect(manifest.files.length).toBe(scanResult.files.length);
    expect(manifest.sourceSystem.os).toBeDefined();

    const aiPrompt = aiPromptBuilder.generateAiPrompt(manifest);
    expect(aiPrompt).toContain('AI RESTORATION PROTOCOL');
    expect(aiPrompt).toContain('RESTORE_MANIFEST.json');
    expect(aiPrompt).toContain('PowerShell');

    const systemReport = manifestService.generateSystemReport(manifest);
    expect(systemReport).toContain('Source Machine Profile');
  });

  it('5. End-to-End Package, Inspect, and Safe Restore workflow', async () => {
    const scanResult = await scanner.scanPaths([testDir]);
    const zipOutput = path.join(testDir, 'output');

    // Step A: Package into ZIP
    const pkgResult = await packager.createPackage(
      scanResult.files,
      scanResult.projects,
      {
        archiveName: 'test_backup.zip',
        outputDirectory: zipOutput,
        compressionLevel: 6,
        includeAiRestorePrompt: true,
        includeSystemReport: true,
        includeFileIntegrity: true,
        includeHumanInstructions: true,
        excludePatterns: [],
      }
    );

    expect(fs.existsSync(pkgResult.outputPath)).toBe(true);
    expect(pkgResult.archiveSizeBytes).toBeGreaterThan(0);

    // Step B: Inspect Archive
    const inspection = await restorer.inspectArchive(pkgResult.outputPath);
    expect(inspection.manifest.manifestVersion).toBe('1.4.0');
    expect(inspection.manifest.files.length).toBe(scanResult.files.length);
    expect(inspection.integrity).toBeDefined();
    expect(inspection.aiPrompt).toBeDefined();

    // Step C: Safe Restore into clean destination directory
    const report = await restorer.restoreArchive({
      archivePath: pkgResult.outputPath,
      destinationMode: 'custom',
      customDestinationRoot: restoreDir,
      driveMappings: {},
      conflictStrategy: 'skip',
      verifyIntegrityBeforeRestore: true,
      dryRun: false,
    });

    expect(report.totalFilesRestored).toBe(scanResult.files.length);
    expect(report.totalFilesFailed).toBe(0);
    expect(report.integrityErrors.length).toBe(0);

    // Step D: Verify restored content on disk
    const restoredReadme = path.join(restoreDir, path.basename(testDir), 'README.md');
    const restoredEntries = fs.readdirSync(restoreDir);
    expect(restoredEntries.length).toBeGreaterThan(0);
  });

  it('6. Scanner normalizes root paths and detects system protected paths', () => {
    const raw = ['C:\\Users\\user', 'C:\\Users\\user\\Desktop', 'C:\\Users\\user'];
    const normalized = scanner.normalizeRootPaths(raw);
    expect(normalized.length).toBe(1);
    expect(normalized[0]).toBe(path.resolve('C:\\Users\\user'));

    expect(scanner.isProtectedSystemPath('C:\\Windows')).toBe(true);
    expect(scanner.isProtectedSystemPath('D:\\$Recycle.Bin')).toBe(true);
    expect(scanner.isProtectedSystemPath('E:\\System Volume Information')).toBe(true);
    expect(scanner.isProtectedSystemPath('C:\\Users\\user\\Projects')).toBe(false);
  });
});
