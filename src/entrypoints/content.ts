import { parseWebpageToMarkdown } from '@/utils/markdown-converter';

export default defineContentScript({
  matches: ['*://*/*'],
  main() {
    browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message.type === 'CMD_EXTRACT_CONTENT') {
        try {
          const result = parseWebpageToMarkdown(document);
          sendResponse({ success: true, data: result });
        } catch (error) {
          console.error("Extraction failed:", error);
          sendResponse({ success: false, error: (error as Error).message });
        }
      }
    });
  },
});
