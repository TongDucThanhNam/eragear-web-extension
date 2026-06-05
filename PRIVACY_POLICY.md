# Eragear Web Copilot - Privacy Policy

**Last Updated:** April 18, 2026

## 1. Overview

Eragear Web Copilot operates as a **Client-side Bridge** that enables seamless integration between your browser and AI-powered websites (ChatGPT, Claude, Gemini, etc.). We are committed to protecting your privacy and ensuring transparency about how our extension handles your data.

## 2. Data Collection & Storage

### We DO NOT Collect:

- ❌ Personal identifiable information (PII)
- ❌ Your AI prompts or conversations
- ❌ Your browsing history
- ❌ Your ChatGPT/Claude/Gemini account credentials
- ❌ Any data transmitted to external servers

### Client-Side Architecture

Our extension operates **entirely on your device (client-side)**:

- ✅ All processing happens locally in your browser
- ✅ Communication occurs directly between your active browser tabs
- ✅ No data is sent to Eragear servers or any third-party servers
- ✅ No tracking or analytics are collected

## 3. How Our Extension Works

Eragear Web Copilot functions as a **Human-in-the-Loop** tool:

1. **User-Initiated Actions:** All operations are triggered by explicit user actions (clicking buttons, selecting text)
2. **Tab Communication:** When you choose to interact with an AI provider, our extension:
   - Locates your existing AI provider tab (ChatGPT, Claude, etc.)
   - If no tab exists, it opens a new one for you
   - Sends your prompt directly to that tab
   - Reads the response locally from the DOM
3. **Local Processing:** All text processing and data handling occur on your device

## 4. Browser Permissions Explained

### Required Permissions:

**`activeTab`** - Allows the extension to access content on your currently active tab **only when you click the extension icon** (popup) or use the keyboard shortcut. This is the primary permission model: no access is granted passively — every page interaction requires your explicit action.

**`tabs`** - Enables the extension to find and manage AI provider tabs. This allows the extension to:

- Locate your existing ChatGPT/Claude/Gemini tabs
- Open new tabs when needed (only when you explicitly request)
- Switch between tabs to facilitate communication

**`storage`** - Stores your user preferences locally on your device (e.g., selected AI provider, enabled features). No personal data is stored.

**`scripting`** - Enables the extension to inject content scripts into the active tab **on demand** when you trigger an action (e.g., opening the popup to clip a page or enabling the highlighter pen). Scripts are never injected passively on every page — they are loaded only when you explicitly use a feature.

### Host Permissions (Domain-Scoped)

Host permissions are requested **only for specific AI provider domains** — not for all websites:

- `chatgpt.com`, `chat.openai.com` — Read AI responses, display copy/sync controls
- `claude.ai` — Read AI responses, display copy/sync controls
- `gemini.google.com` — Read AI responses, display copy/sync controls
- `grok.x.ai` — Read AI responses, display copy/sync controls
- `chat.deepseek.com` — Read AI responses, display copy/sync controls
- `*.google.com/search` — Extract search results for research workflow
- `*.eragear.app`, `localhost` — Bridge communication with Eragear workspace

These permissions allow content scripts to run on these specific sites to:

- Read AI responses from the page DOM
- Display additional UI elements (copy buttons, sync indicators)
- Communicate with your active AI conversations

**No blanket `<all_urls>` or all-sites permission is requested.** Page-level features (content clipping, highlighter pen) are activated exclusively through the `activeTab` + `scripting` user-gesture model.

## 5. No Server Communication

Eragear Web Copilot does **not** communicate with any external servers, including:

- No API calls to Eragear servers
- No data transmission to cloud services
- No analytics or tracking services

## 6. Third-Party Websites

When our extension interacts with third-party AI websites (ChatGPT, Claude, Gemini, etc.):

- Your connection to these websites remains direct between your browser and the provider
- We do not intercept, modify, or store your communications with these providers
- You are subject to the privacy policies of these third-party websites

## 7. Data Security

Since all processing is client-side:

- Your data never leaves your device
- No external data breaches can affect our extension's data handling
- You maintain full control over your information

## 8. Open Source

Eragear Web Copilot is open-source software. You can review our complete codebase at:
[GitHub Repository URL - to be added]

## 9. Children's Privacy

Our service is not directed to children under the age of 13. We do not knowingly collect personal information from children.

## 10. Changes to This Policy

We may update this privacy policy from time to time. We will notify users of any material changes by updating the date at the top of this policy.

## 11. Contact Us

If you have questions about this privacy policy or our data practices, please contact us at:

- Email: tongducthanhnam@gmail.com
- GitHub: [Repository URL - to be added]

---

**Summary:** Eragear Web Copilot is a local-only tool that respects your privacy by operating entirely on your device without collecting, storing, or transmitting any data to external servers.
