# Changelog

All notable changes to Eragear Web Copilot will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned Features

- [ ] Multiple language support
- [ ] Custom prompt templates
- [ ] Export conversation history
- [ ] Dark mode toggle
- [ ] Keyboard shortcuts for Quick AI

## [1.0.1] - 2026-02-26

### Added

- **BYOM (Bring Your Own Model) Architecture** - Client-side integration with AI providers
  - ChatGPT (OpenAI)
  - Claude (Anthropic)
  - Gemini (Google)
  - Grok (xAI)
  - DeepSeek
- **Quick AI Feature** - Ask questions from any webpage using your existing AI sessions
  - Provider selection dropdown
  - Streaming response UI
  - Loading animations
  - Error handling and user feedback
- **Smart Content Extraction** - Extract and format content for Eragear workspace
  - Article metadata extraction (title, author, published date, tags)
  - Markdown conversion with Turndown
  - DOM cleanup for clean content
- **Google Search Integration** - Enhanced research workflow
  - Search results extraction
  - One-click send to Eragear
  - Visual overlay on Google search pages
- **AI Sites Management**
  - Auto-submit configuration per site
  - Custom delay settings
  - Enable/disable per provider
  - Copy button for conversations
  - Auto-sync options
- **Privacy-First Architecture**
  - 100% Client-side operation
  - No server communication
  - No data collection
  - No API keys required
- **Human-in-the-Loop Design**
  - All operations user-initiated
  - Clear visual feedback
  - Transparent permission usage
- **Cross-Browser Support**
  - Chrome/Chromium (MV3)
  - Firefox (WebExtensions API)
- **Developer Features**
  - WXT framework for modern extension development
  - React 19 for popup UI
  - TypeScript for type safety
  - TailwindCSS for styling

### Security & Privacy

- No telemetry or analytics
- No external API calls
- All data processed locally
- Open-source and auditable

### Technical Improvements

- Content scripts for Google Search
- Content scripts for AI sites (chatgpt.com, claude.ai, gemini.google.com, etc.)
- Background service worker for tab management
- Storage for user preferences
- MutationObserver for DOM changes
- Event-based architecture

### Documentation

- Privacy Policy document
- Store Submission Guide
- AGENTS.md with project instructions
- Inline code comments

### Bug Fixes

- Fixed TypeScript compilation errors in auto-features-suggestion.ts
- Fixed forEach callback warnings
- Added null checks for DOM elements

---

## Version Format

- **MAJOR** - Breaking changes or major feature additions
- **MINOR** - New features, backwards compatible
- **PATCH** - Bug fixes, small improvements

## Release Process

1. Update version in `package.json`
2. Update CHANGELOG.md
3. Update version notes in STORE_SUBMISSION_GUIDE.md
4. Build: `npm run build` and `npm run build:firefox`
5. Test thoroughly
6. Create Git tag: `git tag v1.0.1`
7. Submit to Chrome Web Store and Firefox Add-ons
8. Update store URLs in documentation

---

**Note:** This extension is an unofficial integration tool. We are not affiliated with, endorsed by, or connected to OpenAI, Anthropic, Google, xAI, or DeepSeek.
