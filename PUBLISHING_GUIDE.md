# Publish Guide - Eragear Web Copilot

Comprehensive guide for publishing Eragear Web Copilot to Chrome Web Store and Firefox Add-ons (AMO).

---

## Table of Contents

1. [Pre-Publish Checklist](#pre-publish-checklist)
2. [Required Assets](#required-assets)
3. [Chrome Web Store Publish](#chrome-web-store-publish)
4. [Firefox AMO Publish](#firefox-amo-publish)
5. [Post-Publish Maintenance](#post-publish-maintenance)
6. [Common Issues & Solutions](#common-issues--solutions)
7. [Review Guidelines Compliance](#review-guidelines-compliance)

---

## Pre-Publish Checklist

Complete ALL items before submitting to any store:

### Code & Build

- [ ] Run `npm run build` successfully
- [ ] Run `npm run compile` (no errors)
- [ ] Test all features manually in Chrome
- [ ] Test all features manually in Firefox
- [ ] Verify auto-submit works with `?q=` parameter
- [ ] Verify auto-sync detects and sends messages
- [ ] Verify copy button appears and works
- [ ] Verify settings page loads and saves correctly
- [ ] Verify extension works on all AI sites (ChatGPT, Claude, Gemini, Grok, DeepSeek)

### WXT Best Practices

- [ ] All listeners registered synchronously in background.ts
- [ ] No in-memory state in service worker (uses storage)
- [ ] All content scripts have cleanup on `ctx.onInvalidated()`
- [ ] Using type-safe storage (`aiSiteSettings` wrapper)
- [ ] Storage operations batched where possible
- [ ] Shadow DOM used for injected UI
- [ ] No `any` types in critical paths
- [ ] Using `browser` namespace from `wxt/browser`, not `chrome`

### Permissions

- [ ] Only requesting `activeTab` permission
- [ ] No unnecessary `*:///*` permissions
- [ ] Host permissions scoped to specific domains
- [ ] No `tabs` permission (using `activeTab`)
- [ ] No `storage` permission (using default)

### Assets

- [ ] All icons present (16x16, 32x32, 48x48, 96x96, 128x128)
- [ ] Icons follow design guidelines
- [ ] Screenshots captured (at least 1, max 5)
- - [ ] Screenshots show main features
- - [ ] Screenshots are high quality (1280x800 or 640x400)
- [ ] Demo video recorded (optional but recommended)
- [ ] Privacy Policy URL prepared
- [ ] Support email ready

### Documentation

- [ ] Store description written clearly
- [ ] Feature list accurate
- [ ] Privacy policy created and hosted
- [ ] Changelog prepared for v1.0.1
- [ ] Screenshots uploaded to accessible URL

---

## Required Assets

### Icons

All icons must be in `public/icon/` directory:

| Size    | Format | Required | Status |
| ------- | ------ | -------- | ------ |
| 16x16   | PNG    | ✅ Yes   |        |
| 32x32   | PNG    | ✅ Yes   |        |
| 48x48   | PNG    | ✅ Yes   |        |
| 96x96   | PNG    | ✅ Yes   |        |
| 128x128 | PNG    | ✅ Yes   |        |

### Screenshots

Create at least 1, maximum 5 screenshots:

**Required** (at least 1):

1. **Popup/Settings Page** - Show AI Sites Settings with toggles
2. **Google Search** - Show Copilot overlay on search results
3. **AI Site** - Show floating copy button on ChatGPT/Claude

**Optional** (recommended): 4. **Auto-submit Demo** - Show URL with `?q=` parameter 5. **Auto-sync Demo** - Show notification after AI response

**Screenshot Guidelines**:

- Resolution: 1280x800 or 640x400
- Format: PNG or JPEG
- Show extension UI prominently
- Use clear, high-quality screenshots
- No sensitive data visible

### Privacy Policy

Create a privacy policy page and host it (can be GitHub Pages):

**Required Sections**:

```
1. Data Collection
   - What data is collected: None (client-side only)
   - How it's stored: Local browser storage only
   - Third-party access: None

2. Data Usage
   - How data is used: User's browser tabs, conversation text
   - Data processing: Client-side Markdown formatting
   - API access: Optional user-provided Eragear API key

3. Data Sharing
   - No data shared with third parties
   - Eragear API communication: End-to-end encrypted
   - No analytics or tracking

4. Data Security
   - All data stays on user's device
   - No server-side storage
   - HTTPS only for any network requests

5. User Control
   - User can uninstall anytime
   - User can disable features in settings
   - User can clear local storage
   - All features opt-in (auto-sync defaults to OFF)

6. Contact
   - Support email: tongducthanhnam@gmail.com
   - GitHub: https://github.com/TongDucThanhNam/eragear-web-extension/issues
```

**Example Privacy Policy Page**: `https://eragear.app/privacy` or GitHub repo `PRIVACY.md`

---

## Chrome Web Store Publish

### Step 1: Prepare Developer Account

1. Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
2. Sign in with your Google Account
3. Pay $5 USD registration fee (one-time)

### Step 2: Prepare Store Listing

#### Basic Information

- **Name**: Eragear Web Copilot
- **Description** (max 132 characters):
  ```
  Human-in-the-Loop Web Copilot for Eragear AI.
  Bridges your browser research directly to your AI workspace.
  Auto-sync conversations from ChatGPT, Claude, Gemini, Grok, and DeepSeek.
  ```
- **Short Description** (max 80 characters):
  ```
  AI-powered research companion. Auto-sync conversations, auto-submit prompts, and more.
  ```
- **Language**: English (primary)

#### Category

- **Category**: Productivity → Search Tools OR Developer Tools
- **Availability**: Public

#### Screenshots

1. Upload 3-5 screenshots (PNG/JPEG, 1280x800 or 640x400)
2. Order: Show main feature first
3. Suggested order:
   - Popup with AI Settings
   - Google Search overlay
   - ChatGPT with copy button
   - Auto-submit demo
   - Auto-sync notification

#### Privacy & Permissions

- **Privacy Policy URL**: `https://eragear.app/privacy` (or GitHub repo link)
- **Permissions**: Explain why each permission is needed
  - `activeTab`: To access the current tab for content injection and message passing
  - `host_permissions`: To run on ChatGPT, Claude, Gemini, Grok, DeepSeek, Google, and Eragear

#### Listing Language

- **Language**: English
- **Description**: (use the full 132-character description from above)

#### Upload Package

1. Click "Upload updated package"
2. Select `.output/chrome-mv3.zip` (from `npm run zip`)
3. Verify package size (should be ~1.1 MB)

### Step 3: Store Listing Visibility

#### Item Visibility

- ✅ Public
- Category: Productivity

#### Discovery

- ✅ Don't set a visibility limit
- ✅ Display in the Chrome Web Store

#### Additional Information

- **Homepage URL**: `https://github.com/TongDucThanhNam/eragear-web-extension`
- **Support URL**: `https://github.com/TongDucThanhNam/eragear-web-extension/issues`
- **Report Abuse URL**: Same as support URL

### Step 4: Submit for Review

1. Click "Submit for Review"
2. Review will take 3-7 business days
3. Check email for review status
4. Respond quickly to any reviewer questions

### Common Chrome Reviewer Questions

**Q: "Why do you need activeTab permission?"**
A: "To inject content scripts into the current browser tab and send messages between the extension and the AI chat websites (ChatGPT, Claude, etc.). This is necessary for the auto-sync and copy conversation features to work. No personal data is accessed."

**Q: "What data do you collect?"**
A: "We do not collect any user data. The extension operates entirely client-side. All conversation text is stored locally in the user's browser and only sent to the user's Eragear workspace when explicitly requested. No third-party tracking or analytics."

**Q: "Explain the auto-sync feature."**
A: "Auto-sync automatically detects when an AI (ChatGPT, Claude, etc.) finishes responding and offers to sync the conversation to the user's Eragear workspace. This feature is OFF by default and requires explicit user opt-in per AI site. Users can disable it at any time in the extension settings. It respects a 5-second throttle to prevent overwhelming the Eragear workspace."

**Q: "What is the purpose of auto-submit?"**
A: "Auto-submit allows users to quickly start AI conversations by appending a query to the URL (e.g., chatgpt.com/?q=Explain+this+code). This is a convenience feature for bookmarking and sharing prompts. It only works when the user explicitly includes the `?q=` parameter, so it requires user intent. It can be disabled per-site in settings."

---

## Firefox AMO Publish

### Step 1: Prepare Developer Account

1. Go to [Firefox Add-ons Developer Hub](https://addons.mozilla.org/developers/)
2. Sign in or create account
3. Complete developer profile

### Step 2: Prepare Submission

#### Source Code

Firefox requires source code to be publicly accessible:

**Options**:

1. **GitHub Repository** (Recommended):
   - Repository: https://github.com/TongDucThanhNam/eragear-web-extension
   - Tag/Commit: Use a release tag or specific commit
   - Source code should match the submitted package exactly

2. **Upload Source Code**:
   - Upload the entire source directory as a ZIP
   - Must match the extension code exactly

#### Package

1. Build for Firefox:
   ```bash
   npm run build:firefox
   ```
2. Create ZIP for submission:
   ```bash
   npm run zip:firefox
   ```
3. Select `.output/firefox-mv2.zip`
4. Verify file size (should be ~1.1 MB)

### Step 3: Fill Out Submission Form

#### Basic Information

- **Name**: Eragear Web Copilot
- **ID**: `eragear-web-copilot@eragear.app` (from wxt.config.ts)
- **Summary** (max 170 characters):
  ```
  AI-powered research companion. Auto-sync conversations from ChatGPT, Claude, Gemini, Grok, and DeepSeek to your Eragear workspace.
  ```
- **Description**: (max 4000 characters, markdown supported)

  ```markdown
  # Features

  - **Auto-Sync**: Automatically detect when AI finishes responding and sync conversations to Eragear
  - **Auto-Submit**: Quick-start conversations with URL queries (e.g., chatgpt.com/?q=...)
  - **Copy Button**: One-click copy of entire conversations in Markdown format
  - **User Control**: All features opt-in with per-site settings
  - **Privacy-First**: No data collection, client-side only

  # Supported Sites

  - ChatGPT (chatgpt.com, chat.openai.com)
  - Claude (claude.ai)
  - Gemini (gemini.google.com)
  - Grok (grok.x.ai)
  - DeepSeek (chat.deepseek.com)
  - Google Search (google.com)

  # Privacy

  - No data collection
  - No tracking
  - Client-side only
  - User controls all features
  ```

#### Application Details

- **Application**: Firefox Desktop
- **Minimum Version**: 128.0
- **Maximum Version**: Latest
- **Compatibility**: Windows, macOS, Linux

#### Category

- **Category**: Productivity → Search Tools OR Developer Tools

#### Privacy Policy

- **Privacy Policy URL**: `https://eragear.app/privacy` (or GitHub repo link)

#### Licensing

- **License**: MIT (check your actual license)
- **License URL**: Link to LICENSE file in repo

#### Screenshots

1. Upload 3-5 screenshots (PNG/JPEG)
2. Same as Chrome Web Store screenshots
3. Show Firefox-specific UI if any differences exist

#### Version Information

- **Version**: 1.0.1
- **Release Notes**:

  ```
  Initial release:

  - Auto-sync conversations from AI chat sites
  - Auto-submit prompts via URL query parameters
  - One-click copy to Markdown format
  - Per-site settings for full control
  - Type-safe storage and messaging
  - WXT best practices compliance
  - Privacy-first design
  ```

### Step 4: Submit for Review

1. Click "Submit Version"
2. Review typically takes 7-14 days (longer than Chrome)
3. Check email for reviewer questions
4. Respond promptly to AMO-specific questions

### Common AMO Reviewer Questions

**Q: "Why Manifest V2?"**
A: "This extension uses WXT framework which supports both Manifest V2 and V3. For Firefox, we use V2 for better compatibility with existing APIs and wider browser version support. The extension will be updated to V3 when Firefox fully supports all required features."

**Q: "How does the extension respect user privacy?"**
A: "The extension is designed with privacy-first principles:

1.  **No data collection**: No analytics, no tracking, no server-side storage
2.  **Client-side only**: All processing happens in the user's browser
3.  **User control**: All features require explicit opt-in (auto-sync defaults to OFF)
4.  **Minimal permissions**: Only requests what's necessary (activeTab)
5.  **Data ownership**: All data stays on user's device, cleared on uninstall
6.  **Transparent code**: Source code is public and uses standard libraries (React, WXT)"

**Q: "What is the auto-sync feature and why is it safe?"**
A: "Auto-sync automatically detects new AI responses and offers to send them to Eragear. It's safe because:

- **Opt-in only**: Disabled by default, requires explicit user consent per site
- **Throttled**: Minimum 5-second delay between syncs to prevent spam
- **User control**: Can be stopped anytime via settings or Ctrl+Shift+X
- **Visible**: Shows notification when sync occurs
- **Context-aware**: Only syncs when Eragear tab is open
- **No automation**: Does not send follow-up prompts or continue conversations automatically"

**Q: "Explain the messaging between extension and Eragear."**
A: "The extension uses the browser's native messaging API to communicate with the Eragear website:

- **Content scripts**: Injected into AI chat websites to read conversations
- **Bridge script**: Injected into Eragear website to receive messages
- **Background service worker**: Coordinates messages between content scripts
- **No external servers**: All communication is local within the user's browser
- **Type-safe**: Uses WXT's type-safe message protocol to prevent errors
- **User-initiated**: Only sends data when user clicks or explicitly enables auto-sync"

**Q: "Why are there multiple content scripts?"**
A: "The extension uses different content scripts for different purposes, following WXT best practices:

- **ai-sites.content.ts**: Handles auto-submit from URL queries on AI chat sites
- **ai-copy-ui.content.tsx**: Shows floating copy button and handles user interactions
- **auto-sync.content.ts**: Monitors AI responses and syncs to Eragear (opt-in)
- **bridge.content.ts**: Receives messages from extension and forwards to Eragear app
- **google\*.content.ts**: Handles Google Search integration
  Each script is registered only when the user visits a matching URL, minimizing performance impact."

---

## Post-Publish Maintenance

### Monitor Reviews

- [ ] Check Chrome Web Store dashboard weekly
- [ ] Check AMO dashboard weekly
- [ ] Respond to reviewer questions within 24 hours
- [ ] Monitor rating and reviews
- [ ] Address user feedback promptly

### Update Releases

**When to update**:

- Fix critical bugs immediately
- Add new features in minor releases (e.g., 1.0.2)
- Breaking changes in major releases (e.g., 2.0.0)
- Update both Chrome and Firefox simultaneously

**Release Process**:

1. Update version in `package.json` (e.g., 1.0.2)
2. Build for both browsers:
   ```bash
   npm run build
   npm run build:firefox
   ```
3. Update CHANGELOG.md with changes
4. Create new release tag on GitHub
5. Submit to both stores:
   - Chrome: Upload new ZIP package
   - Firefox: Submit new version with updated source code reference
6. Respond to review questions promptly

### Analytics & Feedback

- [ ] Set up basic error tracking (optional)
- [ ] Monitor extension install rates
- [ ] Track feature usage (anonymous, optional)
- [ ] Collect user feedback through GitHub issues
- [ ] Update documentation based on common issues

---

## Common Issues & Solutions

### Chrome Web Store

| Issue                              | Solution                                             |
| ---------------------------------- | ---------------------------------------------------- |
| "Permissions too broad"            | Explain each permission in store description         |
| "Missing privacy policy"           | Host privacy policy page before submitting           |
| "Violates policy"                  | Review Chrome Web Store Developer Program Policy     |
| "Screenshots not showing"          | Ensure PNG/JPEG format, correct dimensions           |
| "Package too large"                | Optimize bundle (current: 1.04 MB, <2 MB is good)    |
| "Rejected for unclear description" | Add detailed feature list with bullet points         |
| "Malicious behavior flag"          | Ensure no hidden automation, all features are opt-in |

### Firefox AMO

| Issue                          | Solution                                             |
| ------------------------------ | ---------------------------------------------------- |
| "Source code not accessible"   | Use GitHub repo or upload source ZIP                 |
| "Manifest V2 concerns"         | Explain that WXT supports both, V2 for compatibility |
| "Data collection concerns"     | Emphasize privacy-first design, no tracking          |
| "Auto-sync flagged"            | Explain opt-in, throttling, user controls            |
| "UI injection concerns"        | Use Shadow DOM (already implemented)                 |
| "Review takes too long"        | Respond quickly to questions, ask for ETA            |
| "Rejected for unclear purpose" | Add detailed description with screenshots            |

### General

| Issue                    | Prevention                                          |
| ------------------------ | --------------------------------------------------- |
| Build errors             | Fix all TypeScript errors, run `npm run compile`    |
| Runtime errors           | Test thoroughly before submission                   |
| Performance issues       | Test on slower devices, optimize if needed          |
| Accessibility            | Test with screen reader, ensure keyboard navigation |
| Browser compatibility    | Test on Chrome, Firefox, Edge, Safari if applicable |
| Security vulnerabilities | Run `npm audit`, fix vulnerabilities                |
| Typos in description     | Proofread multiple times, use spell-checker         |

---

## Review Guidelines Compliance

### Chrome Web Store Policies

✅ **Functional Completeness**

- All features work as described
- No broken or placeholder features
- Tested on all AI sites

✅ **Behavioral Guidelines**

- No unexpected pop-ups
- No deceptive behavior
- Clear purpose and functionality
- No hidden automation (auto-sync is opt-in)

✅ **Content Policies**

- No malicious content
- No adult content
- No copyrighted material without permission
- Accurate store listing

✅ **Security & Privacy**

- No data collection without consent
- Secure communication practices
- Minimal permissions (only `activeTab`)
- Clear privacy policy

✅ **User Experience**

- Intuitive UI
- Clear settings
- Helpful documentation
- Responsive feedback

### Firefox AMO Review Criteria

✅ **Completeness**

- All features functional
- No broken functionality
- Tested on target Firefox version (128+)

✅ **Compatibility**

- Manifest V2 (widely compatible)
- No deprecated APIs
- Works on Firefox Desktop
- Mobile compatibility (if applicable)

✅ **Security**

- No unsafe practices
- No data collection
- No tracking
- Secure messaging

✅ **Usability**

- Clear UI
- Easy to understand
- Good documentation
- Settings accessible

✅ **Code Quality**

- Source code publicly available
- No obfuscation (uses Vite)
- Follows WXT best practices
- No malicious code

✅ **Privacy & Data**

- No data collection
- No third-party data sharing
- Privacy policy provided
- User control emphasized

---

## Quick Reference

### Build Commands

```bash
# Development
npm run dev              # Chrome development
npm run dev:firefox       # Firefox development

# Production Build
npm run build            # Chrome MV3 build
npm run build:firefox    # Firefox MV2 build
npm run compile           # TypeScript check (no output)

# Package
npm run zip               # Chrome ZIP package
npm run zip:firefox       # Firefox ZIP package
```

### File Locations

```
.output/chrome-mv3/        # Chrome build directory
.output/chrome-mv3.zip      # Chrome package
.output/firefox-mv2/        # Firefox build directory
.output/firefox-mv2.zip      # Firefox package
```

### Important Links

- Chrome Web Store Dashboard: https://chrome.google.com/webstore/devconsole
- Firefox Add-ons Developer Hub: https://addons.mozilla.org/developers/
- WXT Documentation: https://wxt.dev
- Chrome Web Store Policies: https://developer.chrome.com/docs/webstore/program-policies
- Firefox Add-ons Policies: https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/Add-on_guidelines

### Support

- GitHub Issues: https://github.com/TongDucThanhNam/eragear-web-extension/issues
- Support Email: tongducthanhnam@gmail.com
- Repository: https://github.com/TongDucThanhNam/eragear-web-extension

---

## Submission Checklist

### Pre-Submission

- [ ] All checklist items completed
- [ ] Build successful for both browsers
- [ ] Package size under 2 MB
- [ ] Screenshots prepared (3-5)
- [ ] Privacy policy page live
- [ ] Store description written and proofread
- [ ] Release notes prepared
- [ ] Source code accessible (for Firefox)
- [ ] Tested on multiple websites

### Submission Day

### Chrome Web Store

- [ ] Developer account created
- [ ] $5 fee paid
- [ ] Basic information filled
- [ ] Screenshots uploaded
- [ ] Privacy policy URL added
- [ ] Package uploaded
- [ ] Submitted for review
- [ ] Review ID: ******\_******

### Firefox AMO

- [ ] Developer account created
- [ ] Source code linked/uploaded
- [ ] Listing form filled
- [ ] Screenshots uploaded
- [ ] Privacy policy URL added
- [ ] Package uploaded
- [ ] Submitted for review
- [ ] Review ID: ******\_******

### Post-Submission

- [ ] Monitor review status daily
- [ ] Respond to reviewer questions within 24 hours
- [ ] Track approval timeline (Chrome: 3-7 days, Firefox: 7-14 days)
- [ ] Prepare update for first version based on feedback

---

## Tips for Success

### Chrome Web Store

1. **Be Specific**: Detail exactly what each permission is for
2. **Show, Don't Tell**: Use screenshots for every major feature
3. **Highlight Privacy**: Emphasize that no data is collected
4. **Be Responsive**: Check email daily during review
5. **Prepare for Questions**: Have answers ready for common reviewer concerns

### Firefox AMO

1. **Provide Source Code**: Make it easily accessible (GitHub repo)
2. **Explain Features Thoroughly**: AMO reviewers are more thorough
3. **Privacy First**: Emphasize data protection
4. **Be Patient**: AMO reviews take longer (up to 14 days)
5. **Follow Guidelines**: Read AMO review criteria carefully
6. **Prepare for Technical Questions**: Be ready to explain architecture, WXT usage, etc.

### Both Stores

1. **Test Thoroughly**: Fix all bugs before submission
2. **Professional Presentation**: Clear descriptions, good screenshots
3. **Quick Responses**: Respond to reviewer questions promptly
4. **Positive Attitude**: Work collaboratively with reviewers
5. **Iterate**: Improve based on feedback for each release

---

## Glossary

- **AMO**: Add-ons Mozilla Organization (Firefox Add-ons site)
- **Manifest**: Extension configuration file (manifest.json)
- **MV2**: Manifest Version 2 (Firefox)
- **MV3**: Manifest Version 3 (Chrome)
- **Content Script**: JavaScript injected into web pages
- **Service Worker**: Background script (Chrome MV3)
- **Auto-Sync**: Feature that automatically syncs conversations
- **Auto-Submit**: Feature that submits prompts from URL parameters
- **Copy Button**: UI element to copy conversations
- **WXT**: Browser extension framework used for development
- **ActiveTab**: Browser permission to access the current tab
- **Shadow DOM**: Encapsulated DOM for injected UI

---

## Appendix: Example Store Descriptions

### Chrome Web Store - Full Description (132 characters)

```
Human-in-the-Loop Web Copilot for Eragear AI. Bridges your browser research directly to your AI workspace. Auto-sync conversations, auto-submit prompts, and more. Privacy-first design.
```

### Chrome Web Store - Extended Description (from detailed description)

```
Eragear Web Copilot is a Human-in-the-Loop research companion for Eragear AI users.

**Key Features:**
- Auto-Sync: Automatically detect when AI finishes responding and sync conversations to your Eragear workspace
- Auto-Submit: Quick-start conversations with URL queries (e.g., chatgpt.com/?q=Explain+this)
- Copy Button: One-click copy of entire conversations in Markdown format
- User Control: All features opt-in with per-site settings
- Privacy-First: No data collection, client-side only
- Multi-Platform: Supports ChatGPT, Claude, Gemini, Grok, and DeepSeek

**Privacy & Security:**
- No data collection or tracking
- All processing happens in your browser
- Minimal permissions (activeTab only)
- Clear privacy policy provided

**Perfect for:**
- Researchers who use multiple AI platforms
- Teams collaborating on AI research
- Anyone who wants to sync conversations to Eragear workspace
```

### Firefox AMO - Summary (170 characters)

```
AI-powered research companion. Auto-sync conversations from ChatGPT, Claude, Gemini, Grok, and DeepSeek to your Eragear workspace. Privacy-first design with user control.
```

---

## Contact & Support

For questions about this guide or the extension:

- **GitHub Issues**: https://github.com/TongDucThanhNam/eragear-web-extension/issues
- **Email**: tongducthanhnam@gmail.com
- **Repository**: https://github.com/TongDucThanhNam/eragear-web-extension

---

_Last Updated: February 2026_
_Version: 1.0_
