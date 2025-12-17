import { browser } from 'wxt/browser';

export default defineBackground(() => {
  browser.runtime.onMessage.addListener(async (message, sender, sendResponse) => {

    // CASE 1: Web App requests a search (Optional now, as user can just click link)
    if (message.type === 'CMD_SEARCH') {
      const url = `https://www.google.com/search?q=${encodeURIComponent(message.query)}&utm_source=eragear.app`;
      browser.tabs.create({ url, active: true });
    }

    // CASE 2: Google Overlay sends search results
    if (message.type === 'CMD_FORWARD_SEARCH_RESULTS') {
      console.log("Background: Received results from Overlay");

      // Broadcast to all Eragear Tabs
      const tabs = await browser.tabs.query({ url: ['*://*.eragear.app/*', '*://localhost/*'] });

      for (const tab of tabs) {
        if (tab.id) {
          console.log("Background: Forwarding to Eragear tab", tab.id);
          browser.tabs.sendMessage(tab.id, {
            type: 'ERAGEAR_RECEIVE_SEARCH',
            data: message.data
          }).catch(e => console.log("Failed to send to tab", tab.id));
        }
      }
    }
  });
});
