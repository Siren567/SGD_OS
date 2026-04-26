# SGD OS

Internal operating system for Shay Gal Digital — a macOS-first desktop builder for client websites, wrapped with Tauri 2.

## Prerequisites (macOS)

1. **Node.js** ≥ 18 (LTS recommended)
2. **Rust toolchain** — install via:
   ```bash
   curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
   ```
3. **Xcode Command Line Tools**:
   ```bash
   xcode-select --install
   ```

## Install

```bash
npm install
```

## Run as a desktop app

```bash
npm run tauri:dev
```

This launches the native SGD OS window (1600×980, centered, min 1280×760), running the React frontend inside.

## Build a `.app` / `.dmg`

```bash
npm run tauri:build
```

Output goes to `src-tauri/target/release/bundle/`.

> **Icons:** the brand logo is at `src-tauri/icons/source-icon.png`. Generate the full macOS icon set with:
> ```bash
> npx @tauri-apps/cli icon src-tauri/icons/source-icon.png
> ```
> This populates `icon.icns`, `icon.ico`, and the PNG sizes referenced in `tauri.conf.json`. `tauri:dev` runs without icons; `tauri:build` requires them.

## Run as a plain web app (fallback)

```bash
npm run dev
```

## Login

Access code: **`sgd2026`**

## Native desktop features

When running in Tauri, the app gets:
- **Open from disk** (Dashboard) — load a previously exported `project.json`.
- **Save to folder** (Builder) — pick any folder; SGD OS creates `Projects/<Client>/project.json` + `assets/`.
- **Export JSON** uses a native macOS save dialog.
- **Image import** — Inspector image fields show a 📂 button to pick a file from your Mac.
- Window status dot (bottom of dock) turns **green** when running natively, dim when in browser.

In the browser, all of the above gracefully fall back to standard web behavior (download link, no folder picker).

## Project layout

```
src/                     React frontend (unchanged structure)
  app/  components/  builder/  pages/  state/  types/  utils/
src-tauri/               Rust + Tauri shell
  src/lib.rs             custom invoke commands (save_project_to_folder, ...)
  capabilities/          Tauri v2 permissions
  tauri.conf.json        window + bundle config
```

## Commands cheat-sheet

| Command | What it does |
|---|---|
| `npm run tauri:dev` | Launch desktop app (hot-reload) |
| `npm run tauri:build` | Bundle `.app` / `.dmg` |
| `npm run dev` | Web-only Vite dev server |
| `npm run build` | Web production build |
