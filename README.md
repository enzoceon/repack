<div align="center">

<img src="./public/logo.png" alt="REPACK Logo" width="128" height="128" />

# REPACK

**Pack Once. Restore Anywhere.**

*Intelligent System Backup & AI-Assisted Restoration Software for Windows Desktop*

[![Platform](https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-0078D6.svg?logo=windows&logoColor=white)](#)
[![Version](https://img.shields.io/badge/version-1.3.0-06B6D4.svg)](#)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6.svg?logo=typescript&logoColor=white)](#)
[![Electron](https://img.shields.io/badge/Electron-32.3-47848F.svg?logo=electron&logoColor=white)](#)
[![React](https://img.shields.io/badge/React-19.0-61DAFB.svg?logo=react&logoColor=black)](#)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC.svg?logo=tailwind-css&logoColor=white)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Download](https://img.shields.io/badge/Download-v1.3.0-00C853.svg?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/enzoceon/repack/releases/download/v1.3.0/repack1.3.0.exe)
[![GitHub Release](https://img.shields.io/github/v/release/enzoceon/repack?style=flat-square&color=06B6D4)](https://github.com/enzoceon/repack/releases)

</div>

---

## Overview

**REPACK** is a modern Windows desktop application designed to capture, organize, verify, and restore complex personal environments, code repositories, toolchain configurations, and user directories into a single self-contained portable archive.

Beyond standard file compression, REPACK records exact absolute file paths, computes SHA-256 integrity hashes during streaming, generates authoritative machine-readable manifests (`RESTORE_MANIFEST.json`), and bundles an autonomous prompt (`AI_RESTORE_PROMPT.md`) enabling modern LLM assistants (such as ChatGPT, Claude, and Gemini) to inspect and reconstruct original workspaces on fresh machines.

---

## Key Capabilities

### 1. Intelligent Filesystem Discovery
- **Windows User Libraries**: Auto-detects Desktop, Documents, Downloads, Pictures, Music, and Videos directories.
- **Project Detection**: Identifies Node.js, Python, Rust, Go, Flutter, Java, C/C++, and .NET repositories automatically.
- **Environment & Key Staging**: Discovers developer settings (`.vscode`, `.ssh`, `.aws`, `.docker`, Git configs).
- **Multi-Drive Architecture**: Indexes all mounted Windows drives (C:, D:, G:, etc.) with real-time storage allocation gauges.
- **Smart Skip Engine**: Filters out bulky, regenerable directories (`node_modules`, `target`, `.gradle`, `.cache`, `bin/obj`).

### 2. Autonomous AI Restoration Engine
Every packaged archive includes complete restoration documentation:
- **`RESTORE_MANIFEST.json`**: Authoritative schema detailing original paths, byte sizes, categories, and relative paths.
- **`AI_RESTORE_PROMPT.md`**: Step-by-step instructions for AI agents with PowerShell restoration scripts and validation checks.
- **`FILE_INTEGRITY.json`**: Pre-computed SHA-256 hashes verifying bit-for-bit extraction authenticity.
- **`SYSTEM_REPORT.md`**: Source machine operating system profile, architecture, hostname, and environment snapshot.

### 3. Native Desktop User Experience
- **Fluid Frameless Shell**: Custom 36px titlebar with minimize, maximize, and close controls.
- **Real Dual-Theme Architecture**: Persistent Dark (Titanium Obsidian) and Light (Porcelain Glass) visual modes.
- **Custom UI Suite**: Fully custom-built Checkbox, Switch, Radio, Select, Slider, and Date & Time Picker components.
- **Native Keyboard Zoom**: Granular interface scaling (70% - 150%) controlled strictly via `Ctrl +`, `Ctrl -`, and `Ctrl 0`.
- **Startup Splash Screen**: Animated brand launch sequence with real-time subsystem initialization telemetry.

---

## Architectural Flow

```
[ SCAN & DISCOVERY ]
        │
        ▼  Auto-detects Windows drives, user libraries, and developer workspaces
[ SELECTION STUDIO ]
        │
        ▼  Filters by category, secrets, date ranges, and size
[ PACKAGING ENGINE ]
        │
        ▼  Streams files into ZIP, calculates SHA-256, generates manifests
[ PORTABLE ARCHIVE ]
        │
        ├── FILES/              (Preserved directory structures by drive)
        ├── RESTORE_MANIFEST.json
        ├── AI_RESTORE_PROMPT.md
        ├── FILE_INTEGRITY.json
        └── SYSTEM_REPORT.md
        │
        ▼
[ RESTORATION STUDIO / AI ASSISTANT ]
           Reconstructs original directory structure and verifies file integrity
```

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Runtime Shell** | [Electron 32](https://www.electronjs.org/) with secure context isolation |
| **Frontend Framework** | [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) |
| **Styling & Theming** | [Tailwind CSS 3.4](https://tailwindcss.com/) with CSS variables |
| **Motion & Transitions**| [Framer Motion 12](https://www.framer.com/motion/) |
| **Build Tooling** | [Vite 6](https://vitejs.dev/) + [esbuild](https://esbuild.github.io/) |
| **Packaging** | [electron-builder](https://www.electron.build/) (Windows Portable x64) |
| **Testing** | [Vitest 3](https://vitest.dev/) |

---

## Getting Started

### Prerequisites
- Windows 10 or Windows 11 (64-bit)
- [Node.js](https://nodejs.org/) (version 20 or higher)
- npm (version 10 or higher)

### Installation & Development

```bash
# Clone the repository
git clone https://github.com/enzoceon/repack.git
cd repack

# Install dependencies
npm install

# Start Vite and Electron in development mode
npm run dev
```

### Running Tests

```bash
npm test
```

### Production Build & Packaging

```bash
# Compile renderer bundle and bundle Electron main process
npm run build

# Package standalone portable executable (repack1.3.0.exe)
npm run dist
```

The output standalone binary will be created in `release/repack1.3.0.exe`.

---

## License

This project is licensed under the [MIT License](LICENSE).
