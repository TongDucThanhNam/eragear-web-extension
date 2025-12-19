import { parseWebpageToMarkdown } from '@/utils/markdown-converter';

export default defineContentScript({
  matches: ['*://*/*'],
  main() {
    browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message.type === 'CMD_EXTRACT_CONTENT') {
        try {
          parseWebpageToMarkdown(document).then((result) => {
              sendResponse({ success: true, data: result });
          }).catch((error) => {
             console.error("Extraction failed:", error);
             sendResponse({ success: false, error: (error as Error).message });
          });
          
          return true; // Indicates asynchronous response
        } catch (error) {
          console.error("Extraction setup failed:", error);
          sendResponse({ success: false, error: (error as Error).message });
        }
      }
    });
  },
});
