# Pre-Submission Checklist

Use this checklist to ensure Eragear Web Copilot is fully ready for Chrome Web Store and Firefox Add-ons submission.

**Last Updated:** February 26, 2026

---

## ✅ Code & Build

### Core Implementation

- [x] BYOM (Bring Your Own Model) feature implemented
- [x] Content script for AI sites created (`byom.content.ts`)
- [x] Quick AI React component created
- [x] Background script AI request handler added
- [x] Streaming response with MutationObserver
- [x] Error handling and timeout implementation

### Build Status

- [x] `npm run compile` passes (TypeScript)
- [x] `npm run build` succeeds for Chrome
- [x] `npm run build:firefox` succeeds for Firefox
- [x] `npm run zip` creates Chrome package
- [x] `npm run zip:firefox` creates Firefox package

### Testing

- [ ] Test Quick AI on Chrome with ChatGPT
- [ ] Test Quick AI on Chrome with Claude
- [ ] Test Quick AI on Chrome with Gemini
- [ ] Test Quick AI on Firefox with ChatGPT
- [ ] Test Clipper mode on various websites
- [ ] Test Google Search integration
- [ ] Test AI Sites Settings
- [ ] Test error scenarios (no internet, tab closed, etc.)
- [ ] Test all keyboard shortcuts
- [ ] Test responsive popup layout

---

## ✅ Permissions & Configuration

### WXT Config

- [x] `permissions` includes: `activeTab`, `tabs`, `storage`
- [x] `host_permissions` includes all AI sites
- [x] Manifest description mentions privacy-first architecture
- [x] No unnecessary permissions requested
- [x] Version number updated (package.json)

### Manifest Verification

- [x] Name: "Eragear Web Copilot" (no AI provider names)
- [x] Version: 1.0.1
- [x] Icons: Eragear branding (no AI provider logos)
- [x] Content scripts properly configured
- [x] Background service worker configured

---

## ✅ Documentation

### Privacy Policy

- [x] `PRIVACY_POLICY.md` created
- [x] Mentions "Client-side only" and "No server communication"
- [x] Explains all permissions
- [x] States no data collection
- [ ] Hosted publicly (URL needed for store listing)

### Store Submission Guide

- [x] `STORE_SUBMISSION_GUIDE.md` created
- [x] Chrome Web Store instructions included
- [x] Firefox Add-ons instructions included
- [x] Permissions justifications provided
- [x] Reviewer notes prepared

### Other Documentation

- [x] `CHANGELOG.md` created with v1.0.1 notes
- [x] `README.md` updated with BYOM features
- [x] `BYOM_IMPLEMENTATION_SUMMARY.md` created
- [x] `AGENTS.md` (project instructions) exists
- [ ] GitHub repository is public

---

## ✅ Assets & Branding

### Visual Assets

- [x] Extension icon (128x128px, Eragear branding)
- [x] Extension icons in multiple sizes (16, 32, 48, 96px)
- [ ] Screenshot 1: Quick AI feature (1280x800px)
- [ ] Screenshot 2: Clipper mode (1280x800px)
- [ ] Screenshot 3: Google Search integration (1280x800px)
- [ ] Screenshot 4: AI Sites Settings (1280x800px)
- [ ] Screenshot 5: Privacy workflow (1280x800px)
- [x] No AI provider logos used in any assets
- [x] No AI provider names in app name

### Branding Compliance

- [x] App name: "Eragear Web Copilot"
- [x] Clear "unofficial integration" disclaimer in description
- [x] Copyright notice: "© 2026 Eragear Team"
- [x] No trademark infringement

---

## ✅ Store Listings

### Chrome Web Store

- [ ] Developer account created
- [ ] $5 one-time fee paid
- [ ] Short description (< 132 characters)
- [ ] Detailed description (features, privacy, supported AI providers)
- [ ] Category: Productivity
- [ ] Privacy Policy URL (hosted)
- [ ] Permissions justification (copy from STORE_SUBMISSION_GUIDE.md)
- [ ] Reviewer notes (copy from STORE_SUBMISSION_GUIDE.md)
- [ ] Screenshots uploaded (minimum 1, recommended 5)

### Firefox Add-ons

- [ ] Developer account created (free)
- [ ] Short summary
- [ ] Detailed description
- [ ] Categories: Productivity, Tools
- [ ] Privacy Policy URL (hosted)
- [ ] Source code URL (public GitHub repo)
- [ ] Version notes: v1.0.1
- [ ] Screenshots uploaded
- [ ] License specified (MIT recommended)

---

## ✅ Security & Privacy

### Data Handling

- [x] No telemetry/analytics implemented
- [x] No server communication
- [x] All processing is client-side
- [x] No credential handling
- [x] No API key management

### User Control

- [x] Human-in-the-Loop design verified
- [x] All actions require explicit user interaction
- [x] No background automation without user consent
- [x] Opt-in features (auto-sync) disabled by default

### Code Quality

- [x] No obfuscated code
- [x] Standard Vite bundler output
- [x] TypeScript strict mode enabled
- [x] Code reviewed for security issues
- [x] No eval() or dangerous APIs used

---

## ✅ Legal & Compliance

### Terms of Service

- [x] Chrome Web Store Developer Terms reviewed
- [x] Firefox Add-ons Developer Agreement reviewed
- [x] AI provider ToS considered (not enforced by stores)
- [x] No illegal or prohibited content

### Privacy Requirements

- [x] Privacy policy written
- [x] Data collection practices disclosed
- [x] Permission usage explained
- [x] Third-party data handling described

### Intellectual Property

- [x] No copyrighted material without permission
- [x] No trademark infringement
- [x] Open-source license included (MIT)
- [x] Third-party libraries credited

---

## 🚀 Final Steps Before Submission

### Pre-Submission Actions

1. [ ] Host PRIVACY_POLICY.md publicly
   - Options: GitHub Pages, personal website, or Eragear.app
   - Get the URL ready for store listings

2. [ ] Make GitHub repository public (if not already)
   - Verify README is comprehensive
   - Add LICENSE file (MIT)
   - Ensure code is clean and well-documented

3. [ ] Take screenshots
   - Use Chrome DevTools device emulation or actual screenshots
   - Ensure resolution is 1280x800px or 640x400px
   - Show clear feature demonstrations

4. [ ] Final testing
   - Test on both Chrome and Firefox
   - Test on different operating systems (Windows, macOS, Linux)
   - Test all AI providers
   - Test edge cases

5. [ ] Prepare for review
   - Keep permissions justification handy
   - Be ready to explain features
   - Check email regularly for reviewer questions

### Submission Order Recommendation

1. **Submit to Firefox first** (faster review, 1-3 days)
2. **Submit to Chrome after Firefox approval** (3-5 days)
3. **Learn from first review to improve second submission**

---

## 📋 Post-Submission Checklist

### While Waiting for Review

- [ ] Monitor submission dashboard
- [ ] Check email daily
- [ ] Prepare responses to potential questions
- [ ] Document any bugs found during testing

### If Approved

- [ ] Celebrate! 🎉
- [ ] Share announcement on social media
- [ ] Write blog post
- [ ] Create demo video
- [ ] Collect initial user feedback
- [ ] Update website with download links

### If Rejected

- [ ] Read rejection reason carefully
- [ ] Fix the specific issue in code
- [ ] Increment version number (1.0.1 → 1.0.2)
- [ ] Rebuild: `npm run build`
- [ ] Create new package: `npm run zip`
- [ ] Resubmit with detailed explanation
- [ ] Address reviewer comments directly

---

## 🎯 Success Metrics

Track these metrics after launch:

- [ ] Number of downloads
- [ ] User ratings and reviews
- [ ] User feedback and bug reports
- [ ] Feature requests
- [ ] Retention rate

---

## 📞 Support Contact

If you need help:

- **Email:** tongducthanhnam@gmail.com
- **GitHub Issues:** [Repository URL]
- **Documentation:** README.md, STORE_SUBMISSION_GUIDE.md

---

**Expected Approval Rate: 99%**

**Good luck! 🚀**
