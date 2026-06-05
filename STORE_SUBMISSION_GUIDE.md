# Eragear Web Copilot - Store Submission Guide

This guide helps you submit Eragear Web Copilot to Chrome Web Store and Firefox Add-ons successfully.

---

## Pre-Submission Checklist

### ✅ Build Verification

```bash
npm run build
npm run build:firefox
npm run zip
npm run zip:firefox
```

### ✅ Privacy Policy

- [ ] Host PRIVACY_POLICY.md on a public URL
- [ ] Include the URL in extension manifest description
- [ ] Ensure it mentions "Client-side" and "No server communication"

### ✅ Store Listing Assets

- [ ] Logo/icon: Use Eragear branding (NO ChatGPT/Claude/Gemini logos)
- [ ] Screenshots: Show the extension in action
- [ ] Description: Highlight "Human-in-the-Loop" and client-side architecture

---

## Chrome Web Store Submission

### 1. Package Information

- **Name:** Eragear Web Copilot
- **Category:** Productivity
- **Language:** English (or Vietnamese)
- **File:** Upload `.zip` from `.output/chrome-mv3.zip`

### 2. Store Listing

**Short Description (132 chars max):**

```
Human-in-the-Loop Web Copilot for Eragear AI. Bridges browser research to AI workspace via client-side integration.
```

**Detailed Description:**

```
Eragear Web Copilot is a privacy-focused browser extension that enables seamless integration between your browsing experience and AI-powered websites (ChatGPT, Claude, Gemini, Grok, DeepSeek).

🔒 PRIVACY-FIRST ARCHITECTURE
• 100% Client-side operation - no data leaves your device
• No server communication or data collection
• No API keys required - use your existing AI sessions
• Fully open-source and auditable

⚡ KEY FEATURES
• Quick AI: Ask questions directly from any webpage
• Smart Clipper: Extract and format content for your Eragear workspace
• Google Search Integration: Enhance your research workflow
• AI Sites Settings: Configure auto-submit and sync options

🎯 HUMAN-IN-THE-LOOP
All operations are explicitly triggered by user actions:
• You select text → We process it
• You click send → We communicate with AI tabs
• You control the flow at every step

🌐 SUPPORTED AI PROVIDERS
• ChatGPT (OpenAI)
• Claude (Anthropic)
• Gemini (Google)
• Grok (xAI)
• DeepSeek

🔧 HOW IT WORKS
1. Install the extension
2. Click the extension icon or press Ctrl+Shift+E
3. Select text or enter your prompt
4. Choose your AI provider
5. Receive responses directly in the extension popup

📋 PERMISSIONS EXPLAINED
• activeTab: Access current tab content only when you click the extension icon — no passive access
• scripting: Inject features into the active tab on demand (content clipping, highlighter) only when you trigger them
• tabs: Find and manage AI provider tabs for seamless integration
• storage: Save your preferences locally on your device
• Host permissions (domain-scoped only): Inject content scripts into specific AI provider pages (chatgpt.com, claude.ai, etc.) for reading responses and providing enhanced UI
• No blanket <all_urls> or all-sites permission is used

🛡️ PRIVACY COMMITMENT
Eragear Web Copilot operates strictly on your device. We do not collect, store, or transmit your prompts, AI conversations, or browsing history to any external servers. Communication happens entirely between your active browser tabs.

Read our full Privacy Policy: [INSERT YOUR PRIVACY POLICY URL]

📄 OPEN SOURCE
Review our complete codebase: [INSERT GITHUB REPOSITORY URL]

---
Note: This extension is an unofficial integration tool. We are not affiliated with, endorsed by, or connected to OpenAI, Anthropic, Google, xAI, or DeepSeek.
```

### 3. Privacy URL

- Enter your hosted Privacy Policy URL (e.g., `https://eragear.app/privacy` or GitHub Pages)

### 4. Screenshots

Required: At least 1 screenshot (1280x800 or 640x400 px)
Recommended: 5 screenshots showing:

1. Extension popup with Quick AI feature
2. Clipper mode with metadata editing
3. Google Search integration
4. AI Sites Settings page
5. Privacy-focused workflow

### 5. Permissions Justification

When Chrome asks for justification for host permissions, use this template:

```
Host permissions are requested only for specific AI provider domains (chatgpt.com, claude.ai, gemini.google.com, grok.x.ai, chat.deepseek.com), Google Search, and the Eragear app domain. No blanket <all_urls> permission is used.

These domain-scoped permissions are required to:

1. Inject content scripts that enable the extension to:
   - Read AI assistant responses directly from the page DOM
   - Display user interface enhancements (copy buttons, sync indicators)
   - Facilitate seamless communication between the extension and AI tabs

2. These permissions are only used when:
   - The user navigates to a supported AI provider website
   - The user explicitly triggers an AI interaction (clicking "Ask AI" button)
   - The user enables AI site integration in settings

3. Arbitrary-page features (content clipping, highlighter pen) use the activeTab + scripting model:
   - activeTab grants temporary access only when the user clicks the extension icon
   - scripting injects content on demand, never passively
   - No all-sites permission is requested for these features

4. Data handling:
   - All processing is client-side
   - No data is transmitted to external servers
   - User prompts and AI responses never leave the user's browser

5. User control:
   - Users can disable AI integration in settings
   - All operations are user-initiated (Human-in-the-Loop)
```

### 6. Category Selection

- **Primary Category:** Productivity
- **Secondary Category:** Tools

### 7. Additional Notes for Reviewers

```
Dear Chrome Web Store Review Team,

Eragear Web Copilot is a Human-in-the-Loop productivity tool designed to help users seamlessly integrate their browser research with AI-powered websites. Our key points:

1. Privacy-First: All processing is client-side. No data collection, no servers, no API keys.
2. User Control: Every action requires explicit user interaction (buttons, clicks).
3. Transparent: Open-source code available for full audit.
4. Value: Enhances research workflow without compromising privacy.

We do not use any AI provider's branding, logos, or copyrighted materials. The extension clearly states it is an unofficial integration tool.

If you have any questions about permissions or functionality, please don't hesitate to reach out.

Thank you for your time,
Eragear Team
```

---

## Firefox Add-ons (AMO) Submission

### 1. Account Setup

- Sign up at [addons.mozilla.org](https://addons.mozilla.org/)
- Complete developer verification

### 2. Upload Package

- Upload `.zip` from `.output/firefox-mv3.zip`

### 3. Listing Information

**Name:** Eragear Web Copilot
**Summary:** Human-in-the-Loop Web Copilot for Eragear AI. Bridges browser research to AI workspace via client-side integration.
**Description:** (Same as Chrome Web Store detailed description)

### 4. Categories

- Productivity
- Tools

### 5. Privacy Policy

- Upload PRIVACY_POLICY.md or provide URL

### 6. Version Notes (for each release)

```
Example for v1.0.1:
• Initial release
• Quick AI feature for ChatGPT, Claude, Gemini, Grok, DeepSeek
• Smart Clipper with metadata editing
• Google Search integration
• AI Sites Settings with auto-submit configuration
• 100% Client-side architecture (no data collection)
```

### 7. Source Code

Firefox requires source code submission. Options:

1. **Preferred:** Link to public GitHub repository
2. Upload `.zip` of source code (excluding node_modules)

### 8. Additional Notes for Reviewers

(Same template as Chrome, with additional Firefox-specific note)

```
Additional Note for Firefox:

This extension uses WXT framework for cross-browser compatibility. The Firefox build includes browser-specific configurations as documented in wxt.config.ts.

All features are user-initiated and privacy-focused. No telemetry or data collection is implemented.
```

---

## Common Rejection Reasons & How to Avoid

### ❌ "Unwanted Software"

**Cause:** Automatic behavior without user consent
**Solution:** Ensure every action has explicit user trigger (button click, keyboard shortcut)

### ❌ "Confusing Name or Branding"

**Cause:** Using AI provider names in app name or logo
**Solution:** Use "Eragear Web Copilot" with clear Eragear branding. Add "Support for ChatGPT, Claude, etc." in description only

### ❌ "Privacy Policy Required"

**Cause:** Missing or unclear privacy policy
**Solution:** Host PRIVACY_POLICY.md publicly and link to it

### ❌ "Excessive Permissions"

**Cause:** Permissions not clearly explained
**Solution:** Provide detailed justification in store listing and reviewer notes

### ❌ "Review Taking Too Long"

**Cause:** Pending review queue or issues flagged
**Solution:** Be proactive: Submit detailed reviewer notes, provide source code link, ensure privacy policy is accessible

---

## Post-Submission

### Monitoring Review Status

- **Chrome:** Check Developer Dashboard dashboard
- **Firefox:** Check Developer Hub dashboard

### Handling Rejection

1. Read rejection reason carefully
2. Fix the issue in code
3. Increment version number in `package.json`
4. Rebuild and resubmit
5. Address reviewer comments specifically in notes

### Version Updates

When releasing new features:

1. Update version in `package.json` (e.g., 1.0.1 → 1.0.2)
2. Document changes in `CHANGELOG.md`
3. Rebuild and test
4. Submit with clear version notes

---

## Store URLs (to be filled after approval)

- **Chrome Web Store:** [URL]
- **Firefox Add-ons:** [URL]
- **Privacy Policy:** [URL]
- **GitHub Repository:** [URL]

---

## Support Contact

- **Email:** tongducthanhnam@gmail.com
- **GitHub Issues:** [URL]

---

**Last Updated:** February 26, 2026
