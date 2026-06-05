import { createRoot } from "react-dom/client";
import { useState, useRef, useEffect } from "react";
import { HighlighterPen } from "@/components/HighlighterPen";
import { FloatingStickyNote } from "@/components/FloatingStickyNote";
import { AINotification } from "@/components/AINotification";
import { PromptTemplateManager } from "@/components/PromptTemplateManager";
import { ClipboardBoard } from "@/components/ClipboardBoard";
import { browser } from "wxt/browser";
import { createShadowRootUi } from "wxt/utils/content-script-ui/shadow-root";

interface CyborgRuntimeMessage {
  action: string;
  provider?: string;
  text?: string;
  streaming?: boolean;
  done?: boolean;
}

interface ClipboardItem {
  id: string;
  content: string;
  source: string;
  timestamp: number;
}

interface CyborgManagerState {
  highlighterActive: boolean;
  stickyNoteVisible: boolean;
  stickyNoteContent: string;
  notificationVisible: boolean;
  notificationProvider: string;
  notificationMessage: string;
  templateManagerVisible: boolean;
  clipboardVisible: boolean;
  isStreaming: boolean;
  streamingContent: string;
}

function App() {
  const [state, setState] = useState<CyborgManagerState>({
    highlighterActive: false,
    stickyNoteVisible: false,
    stickyNoteContent: "",
    notificationVisible: false,
    notificationProvider: "chatgpt",
    notificationMessage: "",
    templateManagerVisible: false,
    clipboardVisible: false,
    isStreaming: false,
    streamingContent: "",
  });

  // Ref to access current state inside the long-lived message listener
  // without re-registering the listener on every state change.
  const stateRef = useRef(state);
  stateRef.current = state;

  const updateState = (updates: Partial<CyborgManagerState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  };

  // Single persistent message listener — registered once, never re-created.
  useEffect(() => {
    const handleMessage = (message: CyborgRuntimeMessage) => {
      if (message.action === "AI_RESPONSE") {
        const { provider, text, streaming, done } = message;
        const current = stateRef.current;

        if (done) {
          updateState({
            isStreaming: false,
            notificationVisible: true,
            notificationProvider: provider,
            notificationMessage: text || "AI response complete!",
            stickyNoteContent:
              current.stickyNoteContent +
              "\n\n--- AI Response ---\n" +
              text,
          });
        } else if (streaming) {
          updateState({
            isStreaming: true,
            notificationProvider: provider,
            streamingContent: text,
            stickyNoteVisible: true,
          });
        }
      } else if (message.action === "CYBORG_TOGGLE_HIGHLIGHTER") {
        const newState = !stateRef.current.highlighterActive;
        updateState({ highlighterActive: newState });
        browser.runtime
          .sendMessage({
            action: "CYBORG_STATE_UPDATE",
            data: { highlighterActive: newState },
          })
          .catch(console.error);
      }
    };

    browser.runtime.onMessage.addListener(handleMessage);
    return () => browser.runtime.onMessage.removeListener(handleMessage);
  }, []); // Intentionally empty — listener registered once, reads state via stateRef

  const getEnhancedPrompt = (content: string) => {
    const url = window.location.href;
    const title = document.title;
    return `Context from current page:
URL: ${url}
Title: ${title}

Content to process:
${content}

Please process the content based on this context.`;
  };

  const toggleHighlighter = () => {
    const newState = !state.highlighterActive;
    updateState({ highlighterActive: newState });
    browser.runtime
      .sendMessage({
        action: "CYBORG_STATE_UPDATE",
        data: { highlighterActive: newState },
      })
      .catch(console.error);
  };

  const handleHighlight = (text: string) => {
    updateState({
      stickyNoteVisible: true,
      stickyNoteContent: state.stickyNoteContent
        ? `${state.stickyNoteContent}\n\n${text}`
        : text,
    });
  };

  const closeStickyNote = () => {
    updateState({ stickyNoteVisible: false, isStreaming: false });
  };

  const sendToAI = async (provider: string) => {
    const prompt = getEnhancedPrompt(state.stickyNoteContent.trim());
    if (!prompt) return;

    updateState({ isStreaming: true, streamingContent: "Waiting for AI..." });

    try {
      const [tab] = await browser.tabs.query({
        active: true,
        currentWindow: true,
      });
      const originTabId = tab?.id;

      const response = await browser.runtime.sendMessage({
        type: "CMD_REQUEST_AI",
        provider,
        prompt,
        originTabId,
      });

      if (!response?.success) {
        updateState({
          isStreaming: false,
          notificationVisible: true,
          notificationProvider: provider,
          notificationMessage: `Error: ${response.error}`,
        });
      }
    } catch (error) {
      updateState({
        isStreaming: false,
        notificationVisible: true,
        notificationProvider: provider,
        notificationMessage: `Error: ${(error as Error).message}`,
      });
    }
  };

  const saveToEragear = async () => {
    const content = state.stickyNoteContent.trim();
    if (!content) return;

    try {
      const tabs = await browser.tabs.query({
        url: "*://*.eragear.app/*",
      });

      if (tabs.length > 0 && tabs[0].id) {
        await browser.tabs.sendMessage(tabs[0].id, {
          type: "ERAGEAR_RECEIVE_READ",
          data: {
            title: "Cyborg Capture",
            source: window.location.href,
            content,
            tags: ["cyborg", "web"],
          },
        });
      }

      updateState({ stickyNoteVisible: false });
    } catch (error) {
      console.error("[Cyborg Manager] Save to Eragear error:", error);
    }
  };

  const dismissNotification = () => {
    updateState({ notificationVisible: false });
  };

  const openTemplateManager = () => {
    updateState({ templateManagerVisible: true });
  };

  const closeTemplateManager = () => {
    updateState({ templateManagerVisible: false });
  };

  const openClipboardBoard = () => {
    updateState({ clipboardVisible: true });
  };

  const executeTemplate = async (
    templateId: string,
    prompt: string,
    provider: string,
  ) => {
    const content = state.stickyNoteContent.trim();
    if (!content) return;

    updateState({
      templateManagerVisible: false,
      stickyNoteVisible: false,
    });

    const finalPrompt = prompt.replace(/{content}/g, content);

    try {
      const [tab] = await browser.tabs.query({
        active: true,
        currentWindow: true,
      });
      const originTabId = tab?.id;

      const response = await browser.runtime.sendMessage({
        type: "CMD_REQUEST_AI",
        provider,
        prompt: finalPrompt,
        originTabId,
      });

      if (!response?.success) {
        console.error(
          "[Cyborg Manager] Template execution failed:",
          response.error,
        );
        updateState({
          notificationVisible: true,
          notificationProvider: provider,
          notificationMessage: `Error: ${response.error}`,
        });
        return;
      }

      console.log("[Cyborg Manager] Template executed successfully");
    } catch (error) {
      console.error("[Cyborg Manager] Template execution error:", error);
      updateState({
        notificationVisible: true,
        notificationProvider: provider,
        notificationMessage: `Error: ${(error as Error).message}`,
      });
    }
  };

  return (
    <>
      <HighlighterPen
        active={state.highlighterActive}
        onToggle={toggleHighlighter}
        onHighlight={handleHighlight}
      />

      {state.stickyNoteVisible && (
        <FloatingStickyNote
          content={state.stickyNoteContent}
          setContent={(newContent) =>
            updateState({ stickyNoteContent: newContent })
          }
          isStreaming={state.isStreaming}
          streamingContent={state.streamingContent}
          onClose={closeStickyNote}
          onSendToAI={sendToAI}
          onSaveToEragear={saveToEragear}
          onOpenTemplates={openTemplateManager}
          onOpenClipboard={openClipboardBoard}
        />
      )}

      {state.notificationVisible && (
        <AINotification
          visible={state.notificationVisible}
          provider={state.notificationProvider}
          message={state.notificationMessage}
          onAction={() => {
            browser.tabs
              .query({ url: "*://*.eragear.app/*" })
              .then((tabs) => {
                if (tabs.length > 0 && tabs[0].id) {
                  browser.tabs.sendMessage(tabs[0].id, {
                    type: "ERAGEAR_RECEIVE_READ",
                    data: {
                      title: "AI Response",
                      source: state.notificationProvider,
                      content: state.notificationMessage,
                      tags: ["ai", "cyborg"],
                    },
                  });
                }
              });
            dismissNotification();
          }}
          onDismiss={dismissNotification}
          autoDismiss={5000}
        />
      )}

      {state.templateManagerVisible && (
        <PromptTemplateManager
          onExecuteTemplate={executeTemplate}
          onClose={closeTemplateManager}
        />
      )}

      {state.clipboardVisible && (
        <ClipboardBoard
          onSelectItem={(item: ClipboardItem) => {
            updateState({
              clipboardVisible: false,
              stickyNoteVisible: true,
              stickyNoteContent: state.stickyNoteContent
                ? `${state.stickyNoteContent}\n\n${item.content}`
                : item.content,
            });
          }}
          onClearAll={() => {
            updateState({ clipboardVisible: false });
          }}
          onClose={() => {
            updateState({ clipboardVisible: false });
          }}
        />
      )}
    </>
  );
}

export default defineContentScript({
  matches: ["<all_urls>"],
  registration: "runtime",
  cssInjectionMode: "ui",
  runAt: "document_idle",
  async main(ctx) {
    // Guard against re-injection (e.g. multiple popup opens in same page session)
    if (document.getElementById("eragear-cyborg-mounted")) {
      console.log("[Cyborg Manager] Already initialized, skipping re-injection");
      return;
    }

    console.log("[Cyborg Manager] Initialized");

    const ui = await createShadowRootUi(ctx, {
      name: "eragear-cyborg",
      position: "inline",
      onMount: (container) => {
        const wrapper = document.createElement("div");
        wrapper.id = "eragear-cyborg-mounted";
        container.append(wrapper);

        const root = createRoot(wrapper);
        root.render(<App />);
        return root;
      },
      onRemove: (root) => {
        root?.unmount();
      },
    });

    ui.mount();
    ctx.onInvalidated(() => {
      ui.remove();
    });
  },
});
