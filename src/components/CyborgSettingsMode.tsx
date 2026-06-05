import { useState } from "react";
import { browser } from "wxt/browser";
import { Icons } from "./Icons";

interface CyborgSettingsModeProps {
  setMode: (mode: "clipper" | "quick-ai") => void;
}

export function CyborgSettingsMode({ setMode }: CyborgSettingsModeProps) {
  const [highlighterEnabled, setHighlighterEnabled] = useState(false);

  const toggleHighlighter = async () => {
    const newState = !highlighterEnabled;
    setHighlighterEnabled(newState);

    try {
      const [tab] = await browser.tabs.query({
        active: true,
        currentWindow: true,
      });

      if (tab?.id) {
        // Inject the cyborg content script on demand via activeTab user gesture.
        // Uses registration: "runtime" — not auto-injected on every page.
        try {
          await browser.scripting.executeScript({
            target: { tabId: tab.id },
            files: ["content-scripts/cyborg.js"],
          });
          // Allow the injected script to mount and register listeners
          await new Promise((resolve) => setTimeout(resolve, 150));
        } catch (e) {
          // May already be injected or on a restricted page — try sending anyway
          console.warn("[Cyborg Settings] Injection skipped:", e);
        }

        await browser.tabs.sendMessage(tab.id, {
          action: "CYBORG_TOGGLE_HIGHLIGHTER",
        });
      }
    } catch (error) {
      console.error("[Cyborg Settings] Failed to toggle highlighter:", error);
    }
  };

  return (
    <div className="w-[400px] h-[600px] background foreground flex flex-col font-sans overflow-hidden border-2 border-foreground/20">
      <div className="flex-shrink-0 bg-muted-bg border-b border-foreground/10 px-4 py-3">
        <button
          type="button"
          onClick={() => setMode("clipper")}
          className="flex items-center gap-2 text-foreground hover:text-accent font-sans font-bold tracking-luxury text-xs transition-all duration-500 group"
        >
          <Icons.Send className="w-3 h-3" />
          <span className="uppercase">Back to Clipper</span>
        </button>
      </div>

      <div className="flex-1 p-4 overflow-y-auto">
        <div className="mb-6">
          <h2 className="font-serif text-2xl foreground mb-2">
            🤖 Cyborg Mode
          </h2>
          <p className="text-sm foreground font-sans leading-relaxed">
            Transform your browser into an AI-assisted research tool. Highlight
            text anywhere and send it to ChatGPT, Claude, or Gemini without
            leaving your current page.
          </p>
        </div>

        <div className="space-y-4">
          <div className="bg-muted-bg p-4 border border-foreground/20 shadow-card">
            <h3 className="font-bold font-sans foreground mb-3 flex items-center gap-2">
              <span className="text-xl">🖊️</span>
              <span>Highlighter Pen</span>
            </h3>

            <div className="mb-4">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={highlighterEnabled}
                  onChange={toggleHighlighter}
                  className="w-5 h-5 border border-foreground/40 text-accent focus:ring-accent"
                />
                <span className="text-sm foreground font-sans">
                  Enable Highlighter Pen
                </span>
              </label>
            </div>

            <div className="text-xs foreground/70 space-y-1">
              <p className="font-bold mb-1">How it works:</p>
              <ol className="list-decimal list-inside space-y-1">
                <li>Select any text on the page</li>
                <li>Click the highlighter that appears</li>
                <li>Text is saved to a sticky note</li>
                <li>Send to AI or save to Eragear</li>
              </ol>
            </div>
          </div>

          <div className="bg-muted-bg p-4 border border-foreground/20 shadow-card">
            <h3 className="font-bold font-sans foreground mb-2 flex items-center gap-2">
              <span className="text-xl">💾</span>
              <span>Sticky Notes</span>
            </h3>
            <p className="text-xs foreground font-sans">
              Drag the sticky note anywhere on the page. Edit content, choose an
              AI provider, and save results directly to your Eragear workspace.
            </p>
          </div>

          <div className="bg-muted-bg p-4 border border-foreground/20 shadow-card">
            <h3 className="font-bold font-sans foreground mb-2 flex items-center gap-2">
              <span className="text-xl">🔔</span>
              <span>AI Notifications</span>
            </h3>
            <p className="text-xs foreground font-sans">
              Get notified when AI responses are ready. Save them with one click
              to your Eragear notes.
            </p>
          </div>
        </div>

        <div className="mt-6 p-4 bg-muted-bg border border-foreground/20">
          <h4 className="font-bold font-sans foreground mb-2">
            🎯 Key Benefits
          </h4>
          <ul className="text-xs foreground space-y-1 font-sans">
            <li>✨ Never switch tabs to copy-paste</li>
            <li>🚀 Work faster with visual workflows</li>
            <li>🔒 100% client-side, no data collection</li>
            <li>🎨 Luxury Editorial design</li>
          </ul>
        </div>
      </div>

      <div className="flex-shrink-0 p-3 bg-muted-bg border-t border-foreground/10">
        <button
          type="button"
          onClick={() => setMode("quick-ai")}
          className="w-full px-4 py-2 bg-foreground text-background font-sans font-bold hover:shadow-button transition-all duration-500 text-sm"
        >
          Try Quick AI →
        </button>
      </div>
    </div>
  );
}
