import { useEffect, useRef, useState } from "react";
import { browser } from "wxt/browser";
import "./App.css";
import { ClipperMode } from "@/components/ClipperMode";
import { GoogleSearchMode } from "@/components/GoogleSearchMode";
import { AISettingsMode } from "@/components/AISettingsMode";
import { QuickAI } from "@/components/QuickAI";
import { CyborgSettingsMode } from "@/components/CyborgSettingsMode";
import { AIHub } from "@/components/AIHub";
import { OnboardingModal } from "@/components/OnboardingModal";
import { QuickStartPanel } from "@/components/QuickStartPanel";
import { ERAGEAR_APP_HOST_MATCHES, isGoogleSearchUrl } from "@/constants/hosts";
import {
  buildReadPayload,
  DEFAULT_TAG,
  isSearchResults,
  parseTags,
  type ClipMetadata,
  type EragearReceiveReadMessage,
  type EragearReceiveSearchMessage,
  type ExtractContentRequest,
  type ExtractContentResponse,
  type ScrapeGoogleRequest,
} from "@/utils/extension-protocol";
import { isNoReceiverError } from "@/utils/extension-errors";
import type { ExtractedContent } from "@/utils/markdown-converter";

const ONBOARDING_KEY = "eragear_onboarding_completed";
const QUICKSTART_KEY = "eragear_quickstart_shown";

type PopupMode =
  | "clipper"
  | "search"
  | "ai-settings"
  | "quick-ai"
  | "ai-hub"
  | "cyborg-settings";
type Status = "idle" | "success" | "copied" | "error";

const DEFAULT_METADATA: ClipMetadata = {
  title: "",
  url: "",
  author: "",
  published: "",
  created: "",
  description: "",
  tags: DEFAULT_TAG,
  siteName: "",
};

export default function App() {
  const [loading, setLoading] = useState(true);
  const [metadata, setMetadata] = useState<ClipMetadata>(DEFAULT_METADATA);
  const [markdownBody, setMarkdownBody] = useState("");
  const [targetTabId, setTargetTabId] = useState<number | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [showProperties, setShowProperties] = useState(false);
  const [mode, setMode] = useState<PopupMode>("clipper");
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showQuickStart, setShowQuickStart] = useState(false);
  const statusTimeoutRef = useRef<number | null>(null);

  // Check if onboarding has been shown
  useEffect(() => {
    const hasOnboarded = localStorage.getItem(ONBOARDING_KEY);
    if (!hasOnboarded) {
      setShowOnboarding(true);
    } else {
      // Show quick start after 3 uses if not dismissed
      const uses = parseInt(localStorage.getItem("eragear_use_count") || "0");
      const hasSeenQuickStart = localStorage.getItem(QUICKSTART_KEY);
      if (uses >= 3 && !hasSeenQuickStart) {
        setShowQuickStart(true);
      }
    }
  }, []);

  // Initialize: Trigger Extraction via Content Script
  useEffect(() => {
    return () => {
      if (statusTimeoutRef.current) {
        window.clearTimeout(statusTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        const eragearTabId = await getEragearTabId();
        setTargetTabId(eragearTabId);

        const tab = await getActiveTab();
        if (!tab?.id) return;
        const activeUrl = tab.url || "";
        const isSearch = isGoogleSearchUrl(activeUrl);
        setMode(isSearch ? "search" : "clipper");

        if (!isSearch) {
          const response = await requestContentExtraction(tab.id);

          if (response.success) {
            const data = response.data;
            const today = getTodayIsoDate();
            setMetadata(
              buildMetadataFromExtraction(data, tab.url || "", today),
            );

            setMarkdownBody(data.content);
          } else {
            console.error("Extraction failed or denied", response.error);
          }
        }
      } catch (e) {
        if (isNoReceiverError(e)) {
          console.warn("Content script not available for this page.");
        } else {
          console.error("Failed to communicate with content script:", e);
        }
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const getFullMarkdown = () => {
    return buildMarkdownDocument(metadata, markdownBody);
  };

  const setStatusWithReset = (nextStatus: Status, delayMs = 2000) => {
    setStatus(nextStatus);
    if (statusTimeoutRef.current) {
      window.clearTimeout(statusTimeoutRef.current);
    }
    statusTimeoutRef.current = window.setTimeout(() => {
      setStatus("idle");
    }, delayMs);
  };

  const handleAction = async (type: "COPY" | "SEND") => {
    if (type === "COPY") {
      try {
        const payload = getFullMarkdown();
        await navigator.clipboard.writeText(payload);
        setStatusWithReset("copied");
      } catch (error) {
        console.error("Failed to copy to clipboard", error);
        setStatusWithReset("error");
      }
      return;
    }

    if (type === "SEND" && targetTabId) {
      const readPayload = buildReadPayload(metadata, markdownBody);
      if (!readPayload) {
        setStatusWithReset("error");
        return;
      }
      const message: EragearReceiveReadMessage = {
        type: "ERAGEAR_RECEIVE_READ",
        data: readPayload,
      };
      try {
        await browser.tabs.sendMessage(targetTabId, message);
        setStatusWithReset("success");
      } catch (error) {
        if (isNoReceiverError(error)) {
          console.warn("Bridge not available in Eragear tab.");
        } else {
          console.error("Failed to send content", error);
        }
        setStatusWithReset("error");
        return;
      }
    }
  };

  const handleSendSearch = async () => {
    try {
      const tab = await getActiveTab();
      if (!tab?.id || !targetTabId) return;

      const results = await requestSearchResults(tab.id);
      if (!isSearchResults(results)) {
        throw new Error("Invalid search results payload");
      }

      const message: EragearReceiveSearchMessage = {
        type: "ERAGEAR_RECEIVE_SEARCH",
        data: results,
      };
      await browser.tabs.sendMessage(targetTabId, message);
      setStatusWithReset("success");
      setTimeout(() => window.close(), 1000);
    } catch (e) {
      if (isNoReceiverError(e)) {
        console.warn("Bridge not available in Eragear tab.");
      } else {
        console.error("Failed to send search results", e);
      }
      setStatusWithReset("error");
    }
  };

  // Quick Start Panel
  if (showQuickStart) {
    return <QuickStartPanel onClose={() => {
      localStorage.setItem(QUICKSTART_KEY, "true");
      setShowQuickStart(false);
    }} />;
  }

  // Onboarding Modal
  if (showOnboarding) {
    return <OnboardingModal onComplete={() => {
      localStorage.setItem(ONBOARDING_KEY, "true");
      setShowOnboarding(false);
    }} />;
  }

  // --- RENDER ---
  // MODE 5: Cyborg Settings
  if (mode === "cyborg-settings") {
    return <CyborgSettingsMode setMode={setMode} />;
  }

  // MODE 4: Quick AI
  if (mode === "quick-ai") {
    return <QuickAI onClose={() => setMode("clipper")} />;
  }

  // MODE 5: AI Hub (Routing Stamps + Debate + Pipeline)
  if (mode === "ai-hub") {
    return <AIHub onClose={() => setMode("clipper")} />;
  }

  // MODE 3: AI Settings
  if (mode === "ai-settings") {
    return <AISettingsMode setMode={setMode} />;
  }

  // MODE 1: Google Search
  if (mode === "search") {
    return (
      <GoogleSearchMode
        status={status}
        targetTabId={targetTabId}
        onSend={handleSendSearch}
      />
    );
  }

  // MODE 2: Standard Clipper (Article)
  return (
    <ClipperMode
      loading={loading}
      metadata={metadata}
      setMetadata={setMetadata}
      markdownBody={markdownBody}
      setMarkdownBody={setMarkdownBody}
      showProperties={showProperties}
      setShowProperties={setShowProperties}
      targetTabId={targetTabId}
      status={status}
      onAction={handleAction}
      onNavigate={(mode) => setMode(mode)}
    />
  );
}

async function getActiveTab() {
  const [tab] = await browser.tabs.query({
    active: true,
    currentWindow: true,
  });
  return tab ?? null;
}

async function getEragearTabId(): Promise<number | null> {
  const eragearTabs = await browser.tabs.query({
    url: ERAGEAR_APP_HOST_MATCHES,
  });
  return eragearTabs[0]?.id ?? null;
}

async function requestContentExtraction(
  tabId: number,
): Promise<ExtractContentResponse> {
  // Inject the content extraction script on demand via activeTab user gesture.
  // The content script uses registration: "runtime" so it is not auto-injected.
  try {
    await browser.scripting.executeScript({
      target: { tabId },
      files: ["content-scripts/content.js"],
    });
    // Allow the injected script to register its message listener
    await new Promise((resolve) => setTimeout(resolve, 100));
  } catch (e) {
    // Injection may fail on restricted pages (chrome://, about:, etc.)
    // or if the script is already injected — proceed to try sending the message.
    console.warn("[Popup] Content script injection skipped:", e);
  }

  const request: ExtractContentRequest = {
    type: "CMD_EXTRACT_CONTENT",
  };
  return (await browser.tabs.sendMessage(
    tabId,
    request,
  )) as ExtractContentResponse;
}

async function requestSearchResults(tabId: number) {
  const request: ScrapeGoogleRequest = { type: "CMD_SCRAPE_GOOGLE" };
  return browser.tabs.sendMessage(tabId, request);
}

function getTodayIsoDate(): string {
  return new Date().toISOString().split("T")[0];
}

function buildMetadataFromExtraction(
  data: ExtractedContent,
  url: string,
  today: string,
): ClipMetadata {
  return {
    title: data.title,
    url,
    author: data.byline || "",
    published: today,
    created: today,
    description: data.excerpt || "",
    tags: data.tags?.join(", ") || DEFAULT_TAG,
    siteName: data.siteName || "",
  };
}

function escapeYamlValue(value: string): string {
  return value.replace(/"/g, '\\"');
}

function buildMarkdownDocument(metadata: ClipMetadata, body: string): string {
  const tagsList = parseTags(metadata.tags)
    .map((tag) => `"${escapeYamlValue(tag)}"`)
    .join(", ");
  const frontmatter = [
    "---",
    `title: "${escapeYamlValue(metadata.title)}"`,
    `source: "${escapeYamlValue(metadata.url)}"`,
    `author: "${escapeYamlValue(metadata.author)}"`,
    `published: "${metadata.published}"`,
    `created: "${metadata.created}"`,
    `description: "${escapeYamlValue(metadata.description).substring(0, 200)}..."`,
    `tags: [${tagsList}]`,
    "---",
  ].join("\n");
  return `${frontmatter}\n\n${body}`;
}
