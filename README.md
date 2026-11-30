<div align="center">

<br>

<img src="./public/logo.png" alt="REPACK Logo" width="160" height="160" />

<br>

# REPACK

### **Pack Once. Restore Anywhere.**

*The world's first AI-native system backup & restoration engine for Windows — archive your entire digital life into a single portable ZIP, then let any LLM reconstruct it on any machine.*

<br>

[![Download REPACK](https://img.shields.io/badge/⬇_Download_REPACK_v1.3.0-00C853?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/enzoceon/repack/releases/download/v1.3.0/repack1.3.0.exe)

<br>

[![Platform](https://img.shields.io/badge/Windows_10_%7C_11-0078D6?style=flat-square&logo=windows&logoColor=white)](#-system-requirements)
[![Release](https://img.shields.io/github/v/release/enzoceon/repack?style=flat-square&color=06B6D4&label=Latest)](https://github.com/enzoceon/repack/releases)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)](#-tech-stack)
[![Electron](https://img.shields.io/badge/Electron-32-47848F?style=flat-square&logo=electron&logoColor=white)](#-tech-stack)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](#-tech-stack)
[![Tailwind](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](#-tech-stack)
[![Vitest](https://img.shields.io/badge/Tests-Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white)](#-running-tests)
[![License](https://img.shields.io/badge/License-MIT-F5C518?style=flat-square)](LICENSE)

<br>

**[📥 Download](#-download)** · **[✨ Features](#-what-can-repack-do)** · **[🏗️ Architecture](#%EF%B8%8F-architecture)** · **[🚀 Getting Started](#-getting-started)** · **[📖 How It Works](#-how-it-works)** · **[🛠 Tech Stack](#-tech-stack)** · **[🤝 Contributing](#-contributing)**

<br>

---

</div>

<br>

## 🎯 The Problem

> *You've spent years building the perfect dev environment — projects scattered across drives, SSH keys in `~/.ssh`, VS Code configs in `~/.vscode`, Docker setups, Git identities, AWS credentials, database configs. Then one day you need to move to a new machine.*
>
> **Traditional backup tools don't understand your environment.** They zip files but lose context. They compress directories but forget where everything came from. They make backups that only you can manually reconstruct — if you even remember how.

<br>

## 💡 The Solution

**REPACK** doesn't just back up files — it **understands your entire digital workspace.**

It scans your drives, identifies your projects (Node.js, Python, Rust, Go, Flutter, Java, C++, .NET), detects sensitive secrets (`.env`, SSH keys, API tokens), maps your Windows libraries, and packages everything into a **self-documenting archive** that includes:

- 🗂️ Your actual files, preserving exact directory structures
- 📋 A machine-readable manifest (`RESTORE_MANIFEST.json`) with every original absolute path
- 🔐 SHA-256 integrity checksums for every single file (`FILE_INTEGRITY.json`)
- 🤖 An AI restoration prompt (`AI_RESTORE_PROMPT.md`) that any LLM can read to reconstruct your environment
- 💻 A complete system profile (`SYSTEM_REPORT.md`) of the source machine

**Hand the archive to ChatGPT, Claude, Gemini, or Copilot, and they know exactly what to do.**

<br>

---

<br>

## ✨ What Can REPACK Do?

<table>
<tr>
<td width="50%">

### 🔍 Intelligent Discovery Engine
- Auto-detects **all Windows drives** (C:, D:, E:, etc.) with real-time storage gauges
- Maps **Windows User Libraries** — Desktop, Documents, Downloads, Pictures, Music, Videos
- Identifies **12+ project types**: Node.js, Python, Rust, Go, Flutter, Java, C++, .NET, Docker, Web, Git
- Discovers **developer environments**: `.vscode`, `.ssh`, `.aws`, `.docker`, `.gitconfig`, `.npmrc`
- **Smart Skip Engine** — auto-excludes regenerable directories (`node_modules`, `target`, `.gradle`, `dist`, `bin/obj`, `__pycache__`)

</td>
<td width="50%">

### 🛡️ Sensitive File Detection
- Pattern-matched detection of **secrets & credentials**:
  - `.env`, `.env.local`, `.env.production`
  - SSH keys (`id_rsa`, `id_ed25519`)
  - Certificates (`.pem`, `.key`, `.pfx`, `.p12`)
  - Credential files (`credentials.json`, `secrets.yaml`)
  - Auth tokens, `.npmrc`, `.dockercfg`, AWS credentials
- Flagged files get a **⚠️ sensitive** badge in the Selection Studio
- Full control: include, exclude, or review before packaging

</td>
</tr>
<tr>
<td width="50%">

### 📦 Packaging & Export Engine
- Streams files into **compressed ZIP archives** with configurable compression (0–9)
- **SHA-256 integrity hashing** computed during streaming — zero extra I/O passes
- Generates **4 authoritative metadata files** automatically:
  - `RESTORE_MANIFEST.json` — complete file database
  - `AI_RESTORE_PROMPT.md` — LLM reconstruction protocol
  - `FILE_INTEGRITY.json` — cryptographic verification hashes
  - `SYSTEM_REPORT.md` — source machine profile
- Real-time progress: speed (MB/s), ETA, file count, bytes processed

</td>
<td width="50%">

### 🔄 Restoration Studio
- **3 restoration modes**: Original paths, Drive-mapped, or Custom root
- **Drive letter remapping** — archive from `D:\Projects` → restore to `E:\Projects`
- **User profile remapping** — `C:\Users\alice` → `C:\Users\bob`
- **4 conflict strategies**: Skip, Overwrite, Keep newer, Rename
- **Pre-restore integrity verification** — validates SHA-256 hashes before extracting
- **Dry-run mode** — preview what would be restored without writing anything
- **Detailed audit report** with per-file success/failure/skip/conflict logs

</td>
</tr>
<tr>
<td width="50%">

### 🤖 AI Companion Engine
- Generates an **autonomous AI prompt** tailored to your specific backup
- Contains **PowerShell restoration scripts** ready for execution
- Includes **validation checklist** for the AI to verify after restoration
- Compatible with: **ChatGPT**, **Claude**, **Gemini**, **GitHub Copilot**, **Cursor**
- The AI gets full context: file paths, project types, drive mappings, prerequisites

</td>
<td width="50%">

### 🎨 Native Desktop Experience
- **Frameless window** with custom 36px titlebar (minimize, maximize, close)
- **Dual-theme system**: Dark (Titanium Obsidian) + Light (Porcelain Glass) with system detection
- **Animated splash screen** with subsystem initialization progress
- **Custom UI toolkit**: Checkbox, Switch, Radio, Select, Slider, Date Picker — all hand-crafted
- **Keyboard shortcuts**: `Ctrl+1` through `Ctrl+7` for tab navigation
- **Native zoom**: `Ctrl+/−` only (pinch-to-zoom disabled for desktop behavior)
- **Logo protection**: drag-and-drop & context menu disabled on brand assets

</td>
</tr>
</table>

<br>

---

<br>

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              REPACK v1.3.0                                      │
│                     Autonomous Environment Engine                               │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│   ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│   │   RENDERER    │    │   PRELOAD    │    │    MAIN      │    │   SERVICES   │  │
│   │   (React)     │◄──►│  (Bridge)    │◄──►│  (Electron)  │◄──►│  (Node.js)   │  │
│   ├──────────────┤    ├──────────────┤    ├──────────────┤    ├──────────────┤  │
│   │ • Dashboard   │    │ contextBridge│    │ BrowserWindow│    │ Scanner      │  │
│   │ • Scan Tab    │    │ • IPC invoke │    │ • IPC Handle │    │ • Drive enum │  │
│   │ • Selection   │    │ • IPC on/off │    │ • Dialogs    │    │ • File walk  │  │
│   │ • Package     │    │ • Secure API │    │ • Shell ops  │    │ • Classify   │  │
│   │ • Restore     │    │              │    │ • Zoom lock  │    │ • Detect     │  │
│   │ • AI Panel    │    │              │    │              │    │              │  │
│   │ • Settings    │    │              │    │              │    │ Packager     │  │
│   │              │    │              │    │              │    │ • Archiver   │  │
│   │ Tailwind CSS │    │              │    │              │    │ • SHA-256    │  │
│   │ Framer Motion│    │              │    │              │    │ • Streaming  │  │
│   │ Lucide Icons │    │              │    │              │    │              │  │
│   │ Theme System │    │              │    │              │    │ Restorer     │  │
│   │              │    │              │    │              │    │ • yauzl      │  │
│   │              │    │              │    │              │    │ • Remap      │  │
│   │              │    │              │    │              │    │ • Verify     │  │
│   │              │    │              │    │              │    │              │  │
│   │              │    │              │    │              │    │ Manifest     │  │
│   │              │    │              │    │              │    │ AI Prompt    │  │
│   └──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘  │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Process Isolation & Security

| Boundary | Mechanism | Purpose |
|:---------|:----------|:--------|
| **Renderer ↔ Main** | `contextBridge` + `ipcRenderer.invoke` | Context isolation — renderer has zero Node.js access |
| **Main Process** | `nodeIntegration: false`, `contextIsolation: true` | Secure Electron defaults |
| **Preload Bridge** | Typed `repackApi` exposed via `contextBridge.exposeInMainWorld` | Explicit, auditable API surface |
| **Zoom Control** | `setVisualZoomLevelLimits(1, 1)` + wheel event interception | Native desktop zoom behavior |

<br>

---

<br>

## 📖 How It Works

<br>

### Phase 1 — Scan & Discover

```
                    ┌────────────────────────┐
                    │   Your Windows Machine  │
                    └────────┬───────────────┘
                             │
              ┌──────────────┼──────────────┐
              ▼              ▼              ▼
         ┌────────┐    ┌────────┐    ┌────────┐
         │ C:\ ⚙️  │    │ D:\ 💾 │    │ E:\ 📀 │    ... all mounted drives
         └────┬───┘    └────┬───┘    └────┬───┘
              │             │             │
              └──────────┬──┘─────────────┘
                         ▼
              ┌──────────────────────┐
              │   ScannerService     │
              │                      │
              │  • Enumerate drives  │
              │  • Walk directories  │
              │  • Classify files    │
              │  • Detect projects   │
              │  • Flag secrets 🔐   │
              │  • Collect metadata  │
              └──────────┬───────────┘
                         ▼
              ┌──────────────────────┐
              │  ScannedFile[]       │
              │  ProjectGroup[]      │
              │  ScanStats           │
              └──────────────────────┘
```

**The Scanner recognizes 12 project ecosystems:**

| Icon | Type | Detection Signal |
|:----:|:-----|:-----------------|
| 📦 | **Node.js** | `package.json` |
| 🦀 | **Rust** | `Cargo.toml` |
| 🐍 | **Python** | `requirements.txt`, `setup.py`, `pyproject.toml` |
| 🎯 | **.NET** | `*.csproj`, `*.sln` |
| 🐹 | **Go** | `go.mod` |
| 🐦 | **Flutter/Dart** | `pubspec.yaml` |
| ☕ | **Java** | `pom.xml`, `build.gradle` |
| ⚙️ | **C/C++** | `CMakeLists.txt`, `Makefile` |
| 🌐 | **Web** | `index.html` + assets |
| 🐳 | **Docker** | `Dockerfile`, `docker-compose.yml` |
| 🔀 | **Git** | `.git/` directory |
| 📁 | **Generic** | Fallback for unrecognized structures |

<br>

### Phase 2 — Selection Studio

Fine-grained control over what goes into your archive:

- **Category filters**: Projects, Configs, Documents, Media, Source code, Sensitive, Archives
- **Bulk operations**: Select all, deselect all, invert selection
- **Per-file toggle**: Include or exclude individual files
- **Size & count metrics**: Real-time display of selected files and total size

<br>

### Phase 3 — Package & Export

```
   Selected Files ──► Archiver (ZIP stream)
                           │
                           ├──► FILES/Drive_C/Users/...    (original structure preserved)
                           ├──► FILES/Drive_D/Projects/... (multi-drive support)
                           ├──► RESTORE_MANIFEST.json      (authoritative file database)
                           ├──► AI_RESTORE_PROMPT.md        (LLM reconstruction protocol)
                           ├──► FILE_INTEGRITY.json         (SHA-256 per-file checksums)
                           ├──► SYSTEM_REPORT.md            (source machine snapshot)
                           └──► RESTORE_INSTRUCTIONS.md     (human-readable quick guide)
```

**What's inside `RESTORE_MANIFEST.json`?**

```jsonc
{
  "manifestVersion": "1.3.0",
  "repackVersion": "1.3.0",
  "backupId": "REPACK_1732985600000_A1B2C3",
  "archiveTitle": "My Development Workspace",
  "sourceSystem": {
    "os": "Windows_NT 10.0.26100",
    "hostname": "DESKTOP-XYZ",
    "username": "developer",
    "architecture": "x64"
  },
  "files": [
    {
      "originalPath": "C:\\Users\\developer\\Projects\\my-app\\src\\index.ts",
      "archivePath": "FILES/Drive_C/Users/developer/Projects/my-app/src/index.ts",
      "size": 2048,
      "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "category": "source",
      "projectType": "node"
    }
    // ... every single file with full metadata
  ]
}
```

<br>

### Phase 4 — Restore (or hand to AI)

**Option A: Use REPACK's built-in Restoration Studio**
- Select archive → Choose destination mode → Configure conflict handling → Restore

**Option B: Give the archive to any AI assistant**
- Extract `AI_RESTORE_PROMPT.md` and feed it to ChatGPT / Claude / Gemini
- The AI reads the manifest, understands the original structure, and generates restoration commands
- It validates integrity hashes after extraction

<br>

---

<br>

## 📥 Download

### Latest Release: `v1.3.0`

| Asset | Size | Platform | Link |
|:------|:-----|:---------|:-----|
| **repack1.3.0.exe** | ~74 MB | Windows 10/11 (x64) | [**⬇ Download**](https://github.com/enzoceon/repack/releases/download/v1.3.0/repack1.3.0.exe) |

> **Portable executable** — no installation required. Download, double-click, and go.

### 💻 System Requirements

| Component | Requirement |
|:----------|:------------|
| **Operating System** | Windows 10 (1903+) or Windows 11 |
| **Architecture** | 64-bit (x64) |
| **RAM** | 4 GB minimum, 8 GB recommended |
| **Disk Space** | 200 MB for the app + space for your archives |
| **Display** | 1280×720 minimum resolution |
| **Runtime** | None — Electron bundles everything |

<br>

---

<br>

## 🚀 Getting Started

### For Users

1. **Download** `repack1.3.0.exe` from [Releases](https://github.com/enzoceon/repack/releases)
2. **Run** the executable — no installation needed
3. **Dashboard** → Click "Launch Discovery Engine" to scan your drives
4. **Select** files and projects you want to back up
5. **Package** into a portable archive
6. **Restore** on any machine, or hand the archive to an AI assistant

### For Developers

```bash
# Clone the repository
git clone https://github.com/enzoceon/repack.git
cd repack

# Install dependencies
npm install

# Start development server (Vite + Electron hot-reload)
npm run dev
```

### 🧪 Running Tests

```bash
# Run the full test suite with Vitest
npm test
```

**Test coverage includes:**
- ✅ File classification accuracy (source, config, document, media, sensitive)
- ✅ Project type detection (Node.js, Rust, Python, .NET, Go, Flutter, Java, C++)
- ✅ Full filesystem scan without blocking
- ✅ Manifest and AI prompt generation with valid schemas
- ✅ **End-to-end pipeline**: Scan → Package → Inspect → Restore → Verify on disk

### 📦 Building for Production

```bash
# Compile TypeScript + bundle renderer + build Electron main process
npm run build

# Package as portable Windows executable
npm run dist
```

Output: `release/repack1.3.0.exe`

<br>

---

<br>

## 🛠 Tech Stack

| Layer | Technology | Purpose |
|:------|:-----------|:--------|
| **Desktop Shell** | [Electron 32](https://www.electronjs.org/) | Frameless window, IPC, native dialogs, OS integration |
| **UI Framework** | [React 19](https://react.dev/) | Component architecture, state management, AnimatePresence |
| **Language** | [TypeScript 5.7](https://www.typescriptlang.org/) | End-to-end type safety across all processes |
| **Styling** | [Tailwind CSS 3.4](https://tailwindcss.com/) | Utility-first CSS with CSS variable theming |
| **Animations** | [Framer Motion 12](https://www.framer.com/motion/) | Page transitions, micro-interactions, splash sequence |
| **Icons** | [Lucide React](https://lucide.dev/) | 30+ icons used across the interface |
| **Build** | [Vite 6](https://vitejs.dev/) + [esbuild](https://esbuild.github.io/) | Sub-second HMR, TypeScript compilation |
| **Compression** | [Archiver 7](https://www.archiverjs.com/) | Streaming ZIP creation with configurable compression |
| **Decompression** | [yauzl 3](https://github.com/thejoshwolfe/yauzl) | Streaming ZIP extraction for restoration |
| **Hashing** | Node.js `crypto` (SHA-256) | File integrity verification |
| **Packaging** | [electron-builder](https://www.electron.build/) | Windows portable x64 executable |
| **Testing** | [Vitest 3](https://vitest.dev/) | Unit + integration tests with real filesystem operations |

<br>

---

<br>

## 📂 Project Structure

```
repack/
├── src/
│   ├── main/                          # Electron main process
│   │   ├── main.ts                    # App entry, BrowserWindow, IPC handlers
│   │   ├── scanner.ts                 # Filesystem scanner, drive enumeration, project detection
│   │   ├── packager.ts                # ZIP archive creation with SHA-256 streaming
│   │   ├── restorer.ts                # Archive extraction, remapping, integrity verification
│   │   ├── manifest.ts                # RESTORE_MANIFEST.json & SYSTEM_REPORT.md generation
│   │   └── aiPromptBuilder.ts         # AI_RESTORE_PROMPT.md autonomous protocol builder
│   │
│   ├── preload/
│   │   └── preload.ts                 # Secure contextBridge API (22 IPC channels)
│   │
│   ├── renderer/
│   │   ├── App.tsx                    # Root component, state orchestration, zoom control
│   │   ├── main.tsx                   # React entry point
│   │   ├── index.css                  # Tailwind directives + CSS variable theming
│   │   ├── index.html                 # HTML shell
│   │   ├── assets/                    # Static assets (logo.png)
│   │   ├── context/
│   │   │   └── ThemeContext.tsx        # Dark/Light/System theme provider
│   │   └── components/
│   │       ├── Titlebar.tsx           # Frameless window titlebar
│   │       ├── Sidebar.tsx            # Navigation with Ctrl+1-7 shortcuts
│   │       ├── SplashScreen.tsx       # Animated startup sequence
│   │       ├── tabs/
│   │       │   ├── DashboardTab.tsx   # Hero card, drive overview, quick actions
│   │       │   ├── ScanTab.tsx        # Drive & folder selection, auto-detect, scan progress
│   │       │   ├── SelectionTab.tsx   # File browser with category filters
│   │       │   ├── PackageTab.tsx     # Compression config, progress tracking
│   │       │   ├── RestoreTab.tsx     # Archive inspection, remapping, dry-run
│   │       │   ├── AiCompanionTab.tsx # AI prompt viewer & configuration
│   │       │   └── SettingsTab.tsx    # Theme, zoom, app info
│   │       └── ui/                    # Custom form components
│   │           ├── CustomCheckbox.tsx
│   │           ├── CustomSwitch.tsx
│   │           ├── CustomRadio.tsx
│   │           ├── CustomSelect.tsx
│   │           ├── CustomSlider.tsx
│   │           └── CustomDatePicker.tsx
│   │
│   ├── shared/
│   │   └── types.ts                   # 20+ TypeScript interfaces shared across all processes
│   │
│   └── test/
│       └── core.test.ts               # 5 test suites: classify, detect, scan, manifest, E2E
│
├── build/                             # Build assets (icon.ico)
├── public/                            # Public static files (logo.png)
├── package.json                       # Dependencies, scripts, electron-builder config
├── vite.config.ts                     # Vite configuration
├── vitest.config.ts                   # Test runner configuration
├── tailwind.config.js                 # Tailwind CSS configuration
├── tsconfig.json                      # TypeScript config (renderer)
├── tsconfig.electron.json             # TypeScript config (main process)
└── postcss.config.js                  # PostCSS (autoprefixer)
```

<br>

---

<br>

## 🎨 UI Showcase

### 7-Tab Workspace Navigation

| # | Tab | Shortcut | Description |
|:-:|:----|:--------:|:------------|
| 1 | **Dashboard** | `Ctrl+1` | Hero overview, drive storage gauges, quick-launch actions |
| 2 | **Scan & Discover** | `Ctrl+2` | Drive selection, auto-detect folders, scan progress telemetry |
| 3 | **Selection & Rules** | `Ctrl+3` | File browser with category filters, bulk operations, sensitive flags |
| 4 | **Package & Export** | `Ctrl+4` | Compression level, metadata toggles, real-time progress (speed, ETA) |
| 5 | **Restore Studio** | `Ctrl+5` | Archive inspection, path remapping, conflict resolution, dry-run |
| 6 | **AI Companion** | `Ctrl+6` | AI prompt preview, LLM configuration |
| 7 | **Settings** | `Ctrl+7` | Theme selection (Dark/Light/System), zoom level, app information |

### Custom Component Library

Every form control in REPACK is **custom-built** — no third-party UI libraries:

- `CustomCheckbox` — Animated check/uncheck with cyan accent
- `CustomSwitch` — iOS-style toggle with spring animation
- `CustomRadio` — Radio groups with smooth selection transitions
- `CustomSelect` — Dropdown with search, keyboard navigation
- `CustomSlider` — Range input with real-time value display
- `CustomDatePicker` — Calendar-based date & time selection

<br>

---

<br>

## 🔒 Security Considerations

| Aspect | Implementation |
|:-------|:---------------|
| **Context Isolation** | `contextIsolation: true`, `nodeIntegration: false` — renderer cannot access Node.js |
| **Preload Bridge** | Only 22 explicitly whitelisted IPC channels exposed via `contextBridge` |
| **Sensitive Detection** | Auto-flags `.env`, SSH keys, certificates, credentials, API tokens |
| **User Control** | All sensitive files require explicit user opt-in before packaging |
| **Integrity** | SHA-256 checksums computed during archival, verified before restoration |
| **Logo Protection** | `draggable=false`, `onDragStart.preventDefault()`, `onContextMenu.preventDefault()` |
| **Zoom Lock** | `setVisualZoomLevelLimits(1,1)` prevents touchpad/touchscreen zoom exploits |

<br>

---

<br>

## 🗺️ Roadmap

- [ ] **Incremental backups** — only package files changed since last archive
- [ ] **Cloud upload** — push archives to Google Drive, OneDrive, S3
- [ ] **Cross-platform** — macOS and Linux support
- [ ] **Scheduled backups** — cron-style automated archival
- [ ] **Encryption** — AES-256 encrypted archives with password protection
- [ ] **Archive diffing** — compare two REPACK archives to see what changed
- [ ] **Plugin system** — custom project type detectors and restore hooks

<br>

---

<br>

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/my-feature`
3. **Commit** your changes: `git commit -m "feat: add my feature"`
4. **Push** to the branch: `git push origin feature/my-feature`
5. **Open** a Pull Request

Please make sure your code passes the test suite (`npm test`) before submitting.

<br>

---

<br>

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

<br>

---

<div align="center">

<br>

<img src="./public/logo.png" alt="REPACK" width="48" height="48" />

**Built with obsessive attention to detail.**

*Pack Once. Restore Anywhere.*

<br>

**[⬆ Back to Top](#repack)**

<br>

</div>
