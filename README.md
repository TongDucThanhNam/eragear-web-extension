![cover-v5-optimized](/src/assets/eragear_promo_tile.png)

<p align="center">
  📌 <a href="https://eragear.app">Introducing Eragear Copilot: Your AI Study Companion</a>
</p>

<p align="center">
  <a href="https://eragear.app">Eragear Cloud</a> ·
  <a href="https://github.com/TongDucThanhNam/eragear-web-extension">Source Code</a> ·
  <a href="./docs/vi-VN/README.md">Documentation</a>
</p>

<p align="center">
    <a href="https://eragear.app" target="_blank">
        <img alt="Static Badge" src="https://img.shields.io/badge/Product-F04438"></a>
    <a href="https://eragear.app/pricing" target="_blank">
        <img alt="Static Badge" src="https://img.shields.io/badge/free-pricing?logo=free&color=%20%23155EEF&label=pricing&labelColor=%20%23528bff"></a>
    <a href="https://github.com/TongDucThanhNam/eragear-web-extension" target="_blank">
        <img alt="Commits last month" src="https://img.shields.io/github/commit-activity/m/TongDucThanhNam/eragear-web-extension?labelColor=%20%2332b583&color=%20%2312b76a"></a>
    <a href="https://github.com/TongDucThanhNam/eragear-web-extension/issues" target="_blank">
        <img alt="Issues closed" src="https://img.shields.io/github/issues-search?query=repo%3ATongDucThanhNam%2Feragear-web-extension%20is%3Aclosed&label=issues%20closed&labelColor=%20%237d89b0&color=%20%235d6b98"></a>
</p>

<p align="center">
  <a href="./README.md"><img alt="README in English" src="https://img.shields.io/badge/English-d9d9d9"></a>
  <a href="./docs/vi-VN/README.md"><img alt="README Tiếng Việt" src="https://img.shields.io/badge/Ti%E1%BA%BFng%20Vi%E1%BB%87t-d9d9d9"></a>
</p>

**Eragear Web Copilot** is a "Client-side Bridge" that connects your browsing context directly to your **Eragear AI** workspace. Designed with a **Human-in-the-Loop** philosophy, it empowers you to control the research flow while AI handles the heavy lifting of reading and summarizing.

Built with **WXT Framework**, **React**, and **TailwindCSS**, it features a unique "Studygram" aesthetic that makes research feel like crafting a personal notebook.

## 🌟 Key Features

-   **Human-in-the-Loop Research**: You are in control. AI suggests searches -> You choose what to click -> AI reads what you verify.
-   **Client-side Bridge**: Your data flows directly from the extension to your open `eragear.app` tabs via secure browser messaging. No hidden servers, no API middleman.
-   **Deep Search Integration**: Automatically displays a "Copilot" overlay on Google Search results to help you filter and send results to AI.
-   **Studygram UI**: A visually pleasing interface designed like a study notebook, featuring sticky notes, washi tapes, and hand-drawn elements.

## 🔄 How it Works

The workflow is entirely **Client-side**:

```mermaid
graph LR
    User[User @ Eragear App] -->|1. Ask Question| AI[Eragear AI]
    AI -->|2. Generate Query| Google[Opens Google Search Tab]
    Google -->|3. Extension Activates| Overlay[Copilot Overlay]
    Overlay -->|4. User Reviews & Sends| AI_Rx["Eragear App (Receives URL/Snippet)"]
    AI_Rx -->|5. AI Analyzes & Selects| URL[Target URL]
    URL -->|6. User Clicks| Page[Web Page]
    Page -->|7. Extension Clips| Content[Markdown Content]
    Content -->|8. Send to AI| Chat[Eragear Chat Context]
```

---

## 🛠️ System Requirements

Before you begin, ensure you have the following installed:

-   **Node.js**: Version 18 or higher (v20 LTS recommended).
-   **Package Manager**: `bun` (Recommended) or `npm`/`pnpm`.
    -   *This extension is optimized for Bun.*

---

## 🚀 Quick Start (Step-by-Step)

### 1. Get the Source Code

```bash
git clone https://github.com/TongDucThanhNam/eragear-web-extension.git
cd eragear-web-extension
```

### 2. Install Dependencies

```bash
bun install
# Or: npm install
```

---

## 💻 Development Guide

Run the development environment with Hot Module Replacement (HMR).

### For Chrome/Chromium

```bash
bun run dev
```
*This command will automatically open a separate Chrome instance with the extension loaded.*

### For Firefox

```bash
bun run dev:firefox
```
*Similarly, this will open Firefox Developer Edition (if installed) or standard Firefox.*

> **Note**: If you encounter a "Profile Missing" error on Linux/Snap, use `bun run dev:firefox` with a manually configured profile in `wxt.config.ts`.

---

## 📦 Build & Publish

When you are ready to publish the extension.

### 1. Build Production

This creates an optimized (minified) extension folder.

```bash
# Build for Chrome (MV3)
bun run build

# Build for Firefox (MV2 - More stable for scraping tools)
bun run build:firefox
```

artifacts will be located in:
-   Chrome: `.output/chrome-mv3`
-   Firefox: `.output/firefox-mv2`

### 2. Package for Store (ZIP)

```bash
# Create .zip for Chrome
bun run zip

# Create .zip for Firefox
bun run zip:firefox
```

ZIP files will be generated in the `.output/` folder.

---

## 📂 Project Structure

```
.
├── assets/                 # Static assets (images, fonts, base css)
├── components/             # Shared React Components
├── entrypoints/            # Extension Entrypoints
│   ├── background.ts       # Service Worker (Background logic)
│   ├── content.ts          # Generic Content Script
│   ├── google.content.ts   # Google Search specific script
│   ├── google_overlay.content.tsx # React-based Overlay UI
│   └── popup/              # Extension Popup UI
├── public/                 # Public files (manifest, icons)
├── utils/                  # Utility functions
├── wxt.config.ts           # Main WXT configuration
└── tailwind.config.js      # Studygram UI configuration
```

## 🎨 Studygram Design System

The extension uses a custom design system with tailored utility classes in `tailwind.config.js`:

-   `font-pacifico`: Hand-written font for large headers.
-   `font-mali`: Cute font for short text.
-   `font-patrick`: Readable font for body text.
-   `.sticky-note`: Creates a sticky note effect.
-   `.washi-tape`: Creates a decorative tape effect.

---

## 📝 Notes for Reviewers (Firefox/Chrome)

If you are a reviewer checking the source code:
1.  Please read `SOURCE_CODE_REVIEW.md` for specific build instructions from the source.
2.  The project does not use obfuscated code, only standard bundler output (Vite).

---

*© 2025 Eragear Team.*