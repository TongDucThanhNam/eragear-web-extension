# Eragear Search Copilot - Feature Documentation

This document outlines the implementation of the **Eragear Search Copilot**, a "Human-in-the-Loop" AI agent that assists users with Google Searches and feeds data back to the Eragear Web App.

## 1. Feature Overview

The Search Copilot allows the Eragear AI to request a Google Search. The user performs the search, and an **In-Page Overlay** appears on Google, allowing the user to select and send the best results back to the AI context.

**Key Capabilities:**
*   **Auto-Trigger**: Activated via `utm_source=eragear.app` in the URL.
*   **Session Persistence**: Stays active during the entire search session (pagination, query refinement) using `sessionStorage`.
*   **Smart Scraping**: robustly extracts titles, URLs, and snippets from various Google Search layouts.
*   **Secure Handoff**: Communicates with the Eragear Web App via a verified Bridge mechanism.

## 2. Architecture

### Extension Components
| File | Purpose |
| :--- | :--- |
| `entrypoints/google_overlay.content.tsx` | **The Core UI**. Injects a Shadow DOM overlay into Google pages. Handles state, UI rendering (Tailwind), and message sending. |
| `entrypoints/overlay.css` | Styles for the Shadow DOM (Tailwind directives + animations). |
| `entrypoints/background.ts` | **Router**. Receives `CMD_FORWARD_SEARCH_RESULTS` from the overlay and broadcasts `ERAGEAR_RECEIVE_SEARCH` to open Eragear tabs. |
| `entrypoints/bridge.content.ts` | **Bridge**. Injected into `eragear.app`. Listens for background messages and `window.postMessage` to the Web App. |
| `wxt.config.ts` | **Manifest**. Configured with "Least Privilege" security model (`activeTab`, specific host permissions). |

### Data Flow
1.  **Web App**: User clicks "Search Google" link (`google.com/search?q=...&utm_source=eragear`).
2.  **Extension (Overlay)**: Detects `utm_source=eragear` -> Mounts UI -> Sets `sessionStorage`.
3.  **User**: Reviews results -> Clicks "Send Results".
4.  **Extension (Overlay)**: Scrapes DOM -> Sends `CMD_FORWARD_SEARCH_RESULTS` to Background.
5.  **Extension (Background)**: Broadcasts `ERAGEAR_RECEIVE_SEARCH`.
6.  **Extension (Bridge)**: Receives message -> `window.postMessage`.
7.  **Web App**: `useExtensionListener` hook receives data -> AI processes context.

## 3. Integration Guide

### Web App Integration
To enable this feature in the Eragear Web App, use the provided `SearchToolCard` component.

**Link Format:**
```typescript
const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}&utm_source=eragear.app`;
```

**Listener Hook:**
Ensure `useExtensionListener.ts` is active in your chat component to handle the incoming data.

## 4. Security & Permissions

We adhere to the **Least Privilege** principle for Chrome Web Store compliance.

*   **`activeTab`**: Used instead of broad tab access.
*   **`scripting`**: Required to inject the overlay.
*   **Host Permissions**: Strictly limited to:
    *   `*://*.eragear.app/*` (The App)
    *   `*://localhost/*` (Dev)
    *   `*://*.google.com/*` (Target)

## 5. UI/UX Design

*   **Technology**: React + TailwindCSS (in Shadow DOM).
*   **Persistence**: Overlay remains visible across page reloads in the same tab.
*   **Feedback**: Button state changes to "Success" (Green) and auto-resets after 5 seconds for continuous usage.
*   **Aesthetics**: Glassmorphism, smooth animations, and interaction states.
