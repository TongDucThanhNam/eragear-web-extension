import { browser } from 'wxt/browser';

export default defineBackground(() => {
  // Store the Eragear tab ID to know where to send results back
  let eragearTabId: number | null = null;

  browser.runtime.onMessage.addListener((message, sender, sendResponse) => {

    // CASE 1: Eragear requests a search
    if (message.type === 'CMD_SEARCH') {
      if (sender.tab?.id) {
        eragearTabId = sender.tab.id; // Remember this tab
        console.log("Background: Received search command from Eragear tab", eragearTabId);

        // Open Google tab (inactive to not disturb user too much, or active if preferred)
        browser.tabs.create({
          url: `https://www.google.com/search?q=${encodeURIComponent(message.query)}`,
          active: false
        }).then((tab) => {
          console.log("Background: Opened Google tab", tab.id);
        });
      }
    }

    // CASE 2: Google Tab sends search results
    if (message.type === 'DATA_SEARCH_RESULTS') {
      console.log("Background: Received data from Google tab", sender.tab?.id);

      // Close the Google tab (Clean up)
      if (sender.tab?.id) {
        browser.tabs.remove(sender.tab.id);
      }

      // Send results back to Eragear Tab
      if (eragearTabId) {
        console.log("Background: Forwarding results to Eragear tab", eragearTabId);
        browser.tabs.sendMessage(eragearTabId, {
          type: 'RESULT_FROM_EXTENSION',
          data: message.data
        });
      }
    }
  });
});
