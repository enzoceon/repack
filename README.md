<div align="center">

<br/>

<img src="assets/hero-banner.svg" alt="REPACK. Autonomous Environment Engine." width="100%"/>

<br/><br/>

<a href="https://github.com/enzoceon/repack"><img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=700&size=22&pause=1200&color=06B6D4&center=true&vCenter=true&width=860&lines=Pack+Once.+Restore+Anywhere.;Zero-Crash+Iterative+Scanning+Engine+v1.4.0.;Autonomous+AI+Restoration+Protocols+for+LLMs.;Zero-Cloud.+Zero-Buffer.+Cryptographic+SHA-256.;Reconstruct+Any+Workspace+on+Any+Machine+Instantly." alt="REPACK typing tagline"/></a>

<br/><br/>

[![Download REPACK](https://img.shields.io/badge/⬇_DOWNLOAD_REPACK_v1.4.0_PORTABLE-00C853?style=for-the-badge&logo=windows&logoColor=white&labelColor=071018)](https://github.com/enzoceon/repack/releases/download/v1.4.0/repack1.4.0.exe)
[![GitHub Release](https://img.shields.io/github/v/release/enzoceon/repack?style=for-the-badge&color=06B6D4&labelColor=071018&label=LATEST)](https://github.com/enzoceon/repack/releases)
[![Sponsor](https://img.shields.io/badge/SPONSOR_DEV-EA4AAA?style=for-the-badge&logo=githubsponsors&logoColor=white&labelColor=071018)](https://github.com/sponsors/enzoceon)

<br/>

![Discovery](https://img.shields.io/badge/01-ZERO_CRASH_DISCOVERY-00D6B2?style=for-the-badge&labelColor=0A101D)
![Security](https://img.shields.io/badge/02-SECRET_SHIELD-3B82F6?style=for-the-badge&labelColor=0A101D)
![Streaming](https://img.shields.io/badge/03-SHA256_STREAM-06B6D4?style=for-the-badge&labelColor=0A101D)
![AI Native](https://img.shields.io/badge/04-AI_AUTONOMOUS-8B5CF6?style=for-the-badge&labelColor=0A101D)
![Portable](https://img.shields.io/badge/05-PORTABLE_EXE-10B981?style=for-the-badge&labelColor=0A101D)

<br/>

**[⚡ About & Overview](#-about-repack--overview) &nbsp;•&nbsp; [✨ Key Features](#-features--capabilities) &nbsp;•&nbsp; [⚙️ Motion Pipeline](#%EF%B8%8F-autonomous-pipeline) &nbsp;•&nbsp; [📥 Download](#-download--system-requirements) &nbsp;•&nbsp; [🤖 AI Protocols](#-the-ai-restoration-protocol) &nbsp;•&nbsp; [💖 Support Dev](#-support-the-developer) &nbsp;•&nbsp; [🛠️ Stack](#%EF%B8%8F-technology-stack)**

<br/>

<img src="assets/divider.svg" width="100%" alt=""/>

</div>

<br/>

<span id="overview"></span>

## ⚡ About REPACK & Overview

> **You've spent years curating your local development machine:** dozens of repositories across multiple NVMe drives, SSH and GPG keypairs, `.env` configurations, API tokens, Docker topologies, VS Code settings, custom command-line utilities, and deeply nested workspace trees.
> 
> **When migrating to a new PC or recovering from system failure, conventional backup tools fail completely.** They treat your system as a flat pile of raw bytes — blindly churning through tens of gigabytes of disposable `node_modules` and compiler caches, stripping absolute path hierarchies, silently skipping sensitive credential files, and leaving you with days of tedious, error-prone manual environment setup.

<br/>

### 🎯 The REPACK Paradigm

**REPACK is an autonomous Windows workstation environment preservation engine** engineered specifically for software developers, DevOps practitioners, and power users. Instead of dumb file copying, REPACK snapshots the true semantic state of your working environment:

1. **Zero-Crash Multi-Drive Indexing:** Discovers and maps directories across all local and external Windows storage drives (`C:`, `D:`, `E:`), intelligently detecting circular NTFS junctions and symlink loops.
2. **Deterministic Artifact Pruning:** Automatically detects 12+ modern programming language stacks (Node.js, Python, Rust, Go, Flutter, .NET, Java, C++, Docker) and strips disposable dependencies (`node_modules`, `target`, `bin/obj`, `.gradle`) so your backups remain featherlight.
3. **Secret Shield & Security Heuristics:** Proactively identifies and alerts you to sensitive credentials (`.env`, SSH keys, `.pem`, `.pfx`, cloud secrets) with configurable exclusion or preservation controls.
4. **Flat-RAM Streaming Compression:** Employs constant-memory stream deflation pipelines with concurrent in-flight SHA-256 cryptographic checksum calculation — generating rock-solid archives without system memory pressure.
5. **Dual Autonomous Rebuilding Pathways:**
   - **Native Restoration Studio:** Open the archive on any Windows machine to visually inspect contents, remap drive letters, normalize user profiles, and restore with granular collision prevention.
   - **Autonomous LLM Directives:** Feed the generated `AI_RESTORE_PROMPT.md` and `RESTORE_MANIFEST.json` into **ChatGPT, Claude, Gemini, or Copilot** — the AI agent reads the exact directory schema and reconstructs your entire developer environment autonomously.
6. **100% Offline & Private:** Zero cloud telemetry, zero remote servers, zero account sign-ins. Your source code and credentials never leave your machine.

<br/>

<img src="assets/divider.svg" width="100%" alt=""/>

<br/>

## ⚙️ Autonomous Pipeline

<div align="center">

<img src="assets/pipeline.svg" width="100%" alt="REPACK 5-Stage Animated Pipeline"/>

</div>

```mermaid
flowchart LR
    A(["💻 Windows System"]) --> B["🔍 Zero-Crash Discovery"]
    B --> C["🛡️ Secret Shield & Skip"]
    C --> D["⚡ Zero-Buffer Streamer"]
    D --> E["📦 REPACK Self-Documenting ZIP"]
    E == "LLM Directive" ==> F["🤖 AI Assistant Rebuild"]
    E == "Native GUI" ==> G["🔄 Restore Studio"]
    F --> H(["🚀 Restored Workspace"])
    G --> H

    classDef source fill:#0c1e33,stroke:#06B6D4,color:#E2E8F0,stroke-width:2px
    classDef process fill:#0F172A,stroke:#3B82F6,color:#E2E8F0,stroke-width:2px
    classDef archive fill:#1e1035,stroke:#8B5CF6,color:#FAF5FF,stroke-width:2px
    classDef target fill:#062d22,stroke:#10B981,color:#E2E8F0,stroke-width:2px

    class A source
    class B,C,D process
    class E archive
    class F,G,H target
```

<br/>

<img src="assets/divider.svg" width="100%" alt=""/>

<br/>

## ✨ Features & Capabilities

<table>
<tr>
<td width="50%" valign="top">

### 🔍 1. Zero-Crash Storage Discovery
- **Iterative Queue Traversal**: Completely non-recursive traversal engine — immune to call stack overflows, even when indexing 500,000+ files.
- **Junction & Symlink Shield**: Automatically detects and severs Windows circular reparse points (`Application Data`, `Local Settings`, etc.) to prevent infinite loops.
- **Cross-Volume Protection**: Safely skips Windows system areas (`$Recycle.Bin`, `System Volume Information`, `Recovery`, `pagefile.sys`) on **all** drives (`C:`, `D:`, `E:`).
- **Multi-Drive De-duplication**: Subsumes overlapping selections (e.g. `C:\` and `C:\Users\Desktop`) to avoid duplicate scans.
- **12+ Stack Recognizers**: Identifies Node.js, Python, Rust, Go, Flutter, Java, C/C++, .NET, Docker, and Git repositories automatically.
- **Smart Skip Filter**: Auto-excludes bulky, regenerable caches (`node_modules`, `target`, `.gradle`, `dist`, `bin/obj`, `__pycache__`).

</td>
<td width="50%" valign="top">

### 🛡️ 2. Secret Shield & Credential Protection
- **Heuristic Pattern Inspection**: Real-time detection of sensitive tokens, private keys, and credential vaults:
  - Environment variables: `.env`, `.env.local`, `.env.production`
  - Private keypairs: `id_rsa`, `id_ed25519`, `.pem`, `.key`
  - Certificates & keystores: `.pfx`, `.p12`, `.keystore`
  - Cloud credentials: `credentials.json`, `secrets.yaml`, AWS configs
- **Safety Toggles**: Sensitive files are visibly highlighted with security badges, letting you review or quarantine them before packaging.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### ⚡ 3. Zero-Memory Streaming Packager
- **Constant Memory Footprint**: Uses Node.js streaming pipelines — packages multi-gigabyte directories without RAM exhaustion.
- **In-Flight SHA-256 Checksums**: Cryptographic hashes are computed while streaming into the archive, avoiding costly second passes.
- **Preserved Hierarchies**: Multi-drive folder trees are systematically mapped into structured `FILES/Drive_C/...` and `FILES/Drive_D/...` zones.
- **Adjustable Deflate Engine**: Choose compression intensity from Level 0 (ultra-fast raw store) to Level 9 (maximum compression).

</td>
<td width="50%" valign="top">

### 🔄 4. Resilient Restoration Studio
- **3 Dynamic Restoration Modes**:
  - `Original`: Restores exactly to source absolute paths.
  - `Mapped`: Remap drive letters (e.g. `D:\Projects` → `E:\Projects`).
  - `Custom Root`: Safely unpack the entire workspace into a dedicated directory.
- **Path & User Translation**: Automatic replacement of source username in user profiles (e.g. `C:\Users\Alice` → `C:\Users\Bob`).
- **Dual Stream Guard**: Catch listeners on both read and write streams prevent unhandled crashes during extraction.
- **Conflict Handling**: Choose between Skip, Overwrite, Keep Newer, or Auto-Rename. Includes Dry-Run mode.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🤖 5. Autonomous LLM Reconstruction
- Every archive embeds `AI_RESTORE_PROMPT.md` and `RESTORE_MANIFEST.json`.
- Gives AI models (ChatGPT, Claude, Gemini, Copilot, Cursor) explicit instructions, drive mapping strategies, and PowerShell commands.
- The AI can walk users step-by-step through toolchain re-installations, package restores (`npm install`, `cargo build`), and environment setup.

</td>
<td width="50%" valign="top">

### 🎨 6. High-Performance Desktop UI
- **Virtualized DOM Pagination**: Smooth 60 FPS browsing with 100-item windowed pagination — zero freeze when reviewing 100,000+ files.
- **Fluid Frameless Window**: Clean 36px custom titlebar with snappy minimize, maximize, and exit controls.
- **Dual Visual Modes**: Seamless toggle between Titanium Obsidian Dark and Porcelain Glass Light themes.
- **True Desktop Zoom**: Strict `Ctrl +` / `Ctrl -` / `Ctrl 0` scaling with pinch-to-zoom gestures blocked.
- **Brand Protection**: Drag-and-drop & context menu prevention for brand assets.

</td>
</tr>
</table>

<br/>

<img src="assets/divider.svg" width="100%" alt=""/>

<br/>

## 🤖 The AI Restoration Protocol

When you create a package, REPACK produces a self-documenting archive. Inside, you'll find:

```
archive.zip
├── FILES/
│   ├── Drive_C/Users/developer/...   (Original absolute structures)
│   └── Drive_D/Projects/...          (Multi-drive source data)
├── RESTORE_MANIFEST.json             (Machine-readable catalog of every file)
├── FILE_INTEGRITY.json               (Pre-computed SHA-256 cryptographic hashes)
├── SYSTEM_REPORT.md                  (Source machine OS, hostname & hardware specs)
├── RESTORE_INSTRUCTIONS.md           (Human-readable quick-start instructions)
└── AI_RESTORE_PROMPT.md              (Autonomous directive for LLMs)
```

### Feeding the Archive to an AI:
1. Extract `AI_RESTORE_PROMPT.md` and `RESTORE_MANIFEST.json`.
2. Paste the contents into **ChatGPT, Claude, Gemini, or GitHub Copilot**.
3. The AI reads the source system profile, maps the drives to your current machine, generates verified PowerShell restoration scripts, and guides toolchain bootstrapping.

<br/>

<img src="assets/divider.svg" width="100%" alt=""/>

<br/>

## 📥 Download & System Requirements

### Current Release: **`v1.4.0`**

| Package File | Size | Architecture | Target Platform | Link |
|:---|:---:|:---:|:---|:---:|
| **`repack1.4.0.exe`** | **~74 MB** | **x64** | **Windows 10 / 11** | [**⬇ Direct Download**](https://github.com/enzoceon/repack/releases/download/v1.4.0/repack1.4.0.exe) |

> 🚀 **Zero Installation Required:** REPACK is distributed as a single standalone portable executable. Simply download and double-click to launch.

#### System Requirements
- **OS**: Windows 10 (Build 1903+) or Windows 11 (64-bit)
- **Memory**: 4 GB RAM minimum (8 GB recommended)
- **Disk Space**: ~200 MB free for runtime + storage for your archives
- **Dependencies**: None. Everything is bundled inside the executable.

<br/>

<img src="assets/divider.svg" width="100%" alt=""/>

<br/>

## 💖 Support the Developer

REPACK is built, maintained, and continually enhanced by **one developer** with an obsession for clean desktop engineering and zero-cloud privacy.

If REPACK saved your workspace, helped you effortlessly migrate to a new machine, or gave you peace of mind with your developer setup, please consider supporting the project. Your contributions directly fund ongoing work on **differential incremental backups**, **AES-256 encrypted archives**, and **decentralized cloud syncing**.

<div align="center">

<br/>

[![Sponsor on GitHub](https://img.shields.io/badge/Sponsor_on_GitHub-EA4AAA?style=for-the-badge&logo=githubsponsors&logoColor=white&labelColor=0A101D)](https://github.com/sponsors/enzoceon)
&nbsp;
[![PayPal](https://img.shields.io/badge/Donate_via_PayPal-00457C?style=for-the-badge&logo=paypal&logoColor=white&labelColor=0A101D)](https://paypal.me/enzoceon)
&nbsp;
[![Ko-fi](https://img.shields.io/badge/Ko--fi-FF5E5B?style=for-the-badge&logo=kofi&logoColor=white&labelColor=0A101D)](https://ko-fi.com/enzoceon)
&nbsp;
[![Star the Repo](https://img.shields.io/badge/Star_the_Repo-06B6D4?style=for-the-badge&logo=github&logoColor=white&labelColor=0A101D)](https://github.com/enzoceon/repack)

<br/>

*Not able to donate right now? **Starring the repository**, reporting issues, and sharing REPACK with fellow developers helps immensely!*

<br/>

</div>

<br/>

<img src="assets/divider.svg" width="100%" alt=""/>

<br/>

## 🛠️ Technology Stack

| Domain | Technology | Implementation Details |
|:---|:---|:---|
| **Runtime Container** | **Electron 32** | Hardened sandboxed architecture, custom frameless window shell |
| **Frontend Framework** | **React 19** | Component tree with virtualized windowed pagination and state choreography |
| **Language** | **TypeScript 5.7** | Strict type system across renderer, preload, and main services |
| **Styling & Theme** | **Tailwind CSS 3.4** | Obsidian Titanium & Porcelain Glass dual theme with CSS variables |
| **Motion Physics** | **Framer Motion 12** | Smooth layout animations, page transitions, and splash telemetry |
| **Scanning Engine** | **Iterative BFS Queue** | Zero-recursion filesystem crawler with symlink/junction cycle detection |
| **Compression Engine** | **Archiver 7** | Zero-buffer streaming ZIP packager with deflate compression |
| **Extraction Engine** | **yauzl 3** | Fast random-access ZIP streaming reader with dual stream error guards |
| **Security & Crypto** | **Node.js Crypto** | In-flight streaming SHA-256 checksum calculation & hash validation |
| **Test Suite** | **Vitest 3** | Comprehensive unit & end-to-end integration tests |

<br/>

<img src="assets/divider.svg" width="100%" alt=""/>

<br/>

## 🚀 Developer Quickstart

To run or build REPACK locally from source:

```bash
# 1. Clone the repository
git clone https://github.com/enzoceon/repack.git
cd repack

# 2. Install dependencies
npm install

# 3. Start development environment (Vite HMR + Electron)
npm run dev

# 4. Run test suite
npm test

# 5. Compile and bundle standalone portable executable
npm run dist
```

The compiled standalone executable will be generated at `release/repack1.4.0.exe`.

<br/>

<img src="assets/divider.svg" width="100%" alt=""/>

<br/>

<div align="center">

<br/>

### Created & Maintained by [enzoceon](https://github.com/enzoceon)

[![GitHub](https://img.shields.io/badge/GitHub-@enzoceon-181717?style=for-the-badge&logo=github&labelColor=0A101D)](https://github.com/enzoceon)
[![Repository](https://img.shields.io/badge/Repository-repack-06B6D4?style=for-the-badge&logo=github&labelColor=0A101D)](https://github.com/enzoceon/repack)

<br/>

<sub>Distributed under the MIT License. &copy; enzoceon. Pack Once. Restore Anywhere.</sub>

<br/>

**[⬆ Return to Top](#repack)**

<br/>

</div>
