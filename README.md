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

### 🔒 Privacy-First Architecture

- **100% Client-side Operation**: All processing happens locally on your device. No data collection, no servers, no API keys required.
- **Bring Your Own Model (BYOM)**: Seamlessly integrate with your existing AI sessions (ChatGPT, Claude, Gemini, Grok, DeepSeek) without additional subscriptions.
- **No Middleman**: Direct browser tab-to-tab communication. Your prompts and responses never leave your device.

### 🚀 AI Integration (BYOM)

- **Quick AI**: Ask questions from any webpage using your existing AI provider tabs
- **Multiple Providers**: ChatGPT, Claude, Gemini, Grok, DeepSeek
- **Streaming Responses**: Real-time text streaming for natural interaction
- **Tab Management**: Automatically finds or opens AI provider tabs as needed

### 📚 Research Workflow

- **Human-in-the-Loop Research**: You are in control. AI suggests searches → You choose what to click → AI reads what you verify.
- **Deep Search Integration**: Automatically displays a "Copilot" overlay on Google Search results to help you filter and send results to AI.
- **Smart Content Extraction**: Clean article scraping with metadata extraction (title, author, tags, dates).
- **Markdown Conversion**: One-click conversion of web content to clean Markdown format.

### 🎨 Studygram UI

- **Notebook Aesthetic**: Visually pleasing interface designed like a study notebook
- **Sticky Notes & Washi Tapes**: Hand-drawn elements for a personal touch
- **Handwritten Fonts**: Custom typography for headers and body text
- **Intuitive Layout**: Easy-to-use popup interface with clear visual feedback

### ⚙️ Advanced Features

- **AI Sites Settings**: Configure auto-submit, custom delays, and sync options per provider
- **Copy Buttons**: One-click copy for AI conversations
- **Auto-Sync**: Optional automatic conversation synchronization (disabled by default)
- **Cross-Browser Support**: Chrome, Chromium, Firefox with consistent experience

## 🔄 How it Works

### BYOM (Bring Your Own Model) Workflow

The extension uses a **Client-side Bridge** architecture to connect with your existing AI provider sessions:

```mermaid
sequenceDiagram
    participant User as 👤 User
    participant Popup as 🧩 Extension Popup
    participant BG as ⚙️ Background Script
    participant AI as 🤖 AI Tab (ChatGPT/Claude/etc.)

    User->>Popup: Enter prompt & click "Ask AI"
    Popup->>BG: Request AI (CMD_REQUEST_AI)
    BG->>BG: Find/Create AI tab
    BG->>AI: Send prompt (ASK_AI)
    AI->>AI: Submit prompt via DOM
    AI->>AI: Wait for response
    AI-->>BG: Stream response (AI_RESPONSE)
    BG-->>Popup: Forward chunks
    Popup->>User: Display streaming text
```

### Research Workflow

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

- **Node.js**: Version 18 or higher (v20 LTS recommended).
- **Package Manager**: `bun` (Recommended) or `npm`/`pnpm`.
  - _This extension is optimized for Bun._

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

_This command will automatically open a separate Chrome instance with the extension loaded._

### For Firefox

```bash
bun run dev:firefox
```

_Similarly, this will open Firefox Developer Edition (if installed) or standard Firefox._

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

- Chrome: `.output/chrome-mv3`
- Firefox: `.output/firefox-mv2`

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
├── docs/                   # Documentation and publishing guides
├── modules/                # WXT modules (if any)
├── public/                 # Public files (manifest, icons)
├── src/
│   ├── assets/             # Static assets (images, fonts, base css)
│   ├── components/         # Shared React components
│   │   ├── ClipperMode.tsx    # Content clipping interface
│   │   ├── GoogleSearchMode.tsx # Google search integration
│   │   ├── AISettingsMode.tsx   # AI sites configuration
│   │   ├── QuickAI.tsx         # BYOM quick AI interface
│   │   └── ...
│   ├── constants/          # Host and URL constants
│   │   ├── hosts.ts           # Host permission configurations
│   │   ├── ai-sites.ts        # AI provider configurations
│   │   └── ...
│   ├── entrypoints/        # Extension entrypoints
│   │   ├── background.ts      # Service worker (background logic)
│   │   ├── bridge.content.ts  # Bridge between web app and extension
│   │   ├── content.ts         # Generic content script
│   │   ├── google.content.ts  # Google Search scraper
│   │   ├── google_overlay.content.tsx # React-based overlay UI
│   │   ├── ai-sites.content.ts    # AI sites auto-submit handler
│   │   ├── byom.content.ts        # BYOM content script
│   │   ├── ai-copy-ui.content.tsx # AI sites copy UI
│   │   └── popup/            # Extension popup UI
│   ├── hooks/              # React hooks
│   ├── utils/              # Shared utilities and protocol helpers
│   │   ├── extension-protocol.ts    # Message types and validation
│   │   ├── ai-site-handler.ts        # AI provider DOM interaction
│   │   ├── markdown-converter.ts     # Content to Markdown conversion
│   │   └── ...
│   └── app.config.ts       # App config
├── CHANGELOG.md            # Version history
├── PRIVACY_POLICY.md       # Privacy documentation
├── STORE_SUBMISSION_GUIDE.md # Guide for publishing to stores
├── wxt.config.ts           # Main WXT configuration
└── tailwind.config.cjs     # Studygram UI configuration
```

## 🔐 Privacy & Security

Eragear Web Copilot is designed with **privacy as the top priority**:

### Data Handling

- ✅ **Zero Data Collection**: No telemetry, no analytics, no tracking
- ✅ **Client-Side Only**: All processing happens on your device
- ✅ **No Server Communication**: No API calls, no data transmission
- ✅ **No Cloud Storage**: No data sent to any external servers

### User Control

- ✅ **Human-in-the-Loop**: Every action requires explicit user interaction
- ✅ **Transparent Permissions**: Clear explanation of all required permissions
- ✅ **Opt-in Features**: Auto-sync and automation are disabled by default
- ✅ **Open Source**: Full code available for audit and review

### Security Practices

- ✅ **No Third-Party APIs**: Only uses browser's native WebExtensions API
- ✅ **No Remote Code Execution**: All code bundled in extension
- ✅ **No Credential Handling**: Never accesses or stores AI account credentials
- ✅ **Minimal Permissions**: Only requests necessary permissions

For detailed privacy information, see [PRIVACY_POLICY.md](./PRIVACY_POLICY.md)

---

## 🎨 Studygram Design System

The extension uses a custom design system with tailored utility classes in `tailwind.config.cjs`:

- `font-pacifico`: Hand-written font for large headers.
- `font-mali`: Cute font for short text.
- `font-patrick`: Readable font for body text.
- `.sticky-note`: Creates a sticky note effect.
- `.washi-tape`: Creates a decorative tape effect.

---

## 📝 Notes for Reviewers (Firefox/Chrome)

If you are a reviewer checking the source code:

1.  Please read `STORE_SUBMISSION_GUIDE.md` for detailed explanations of permissions and features.
2.  Please review `PRIVACY_POLICY.md` for comprehensive privacy information.
3.  The project does not use obfuscated code, only standard bundler output (Vite).
4.  All AI provider interactions use standard DOM manipulation and MutationObserver.
5.  No data collection, telemetry, or server communication is implemented.

## 📚 Additional Documentation

- [CHANGELOG.md](./CHANGELOG.md) - Version history and release notes
- [PRIVACY_POLICY.md](./PRIVACY_POLICY.md) - Detailed privacy policy
- [STORE_SUBMISSION_GUIDE.md](./STORE_SUBMISSION_GUIDE.md) - Guide for publishing to stores
- [AGENTS.md](./AGENTS.md) - Project instructions and architecture

---

**Note:** This extension is an unofficial integration tool. We are not affiliated with, endorsed by, or connected to OpenAI, Anthropic, Google, xAI, or DeepSeek.

_© 2026 Eragear Team._
