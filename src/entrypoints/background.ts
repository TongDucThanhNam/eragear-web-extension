import { browser } from 'wxt/browser';


export default defineBackground(() => {
  // Listen for keyboard shortcuts
  browser.commands.onCommand.addListener(async (command) => {
    console.log(`Command triggered: ${command}`);

    if (command === 'quick-clip-page') {
      const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
      
      if (tab?.id) {
        try {
          // Send command to content script to extract markdown
          // Note: content.ts must be listening for 'CMD_EXTRACT_CONTENT'
          const response = await browser.tabs.sendMessage(tab.id, { 
            type: 'CMD_EXTRACT_CONTENT' 
          });
          
          console.log('Quick clip response:', response);
          
          // Using browser.runtime.sendMessage to notify Bridge -> Web App if needed
          // Or just log it for now as per instructions. 
          // Note: To send to Eragear App, we would reuse the broadcast logic below if we wanted to save it directly.
          
        } catch (error) {
          console.error('Failed to execute quick clip:', error);
        }
      }
    }
  });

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
