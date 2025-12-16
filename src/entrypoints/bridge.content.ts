import { browser } from 'wxt/browser';

export default defineContentScript({
    matches: ['*://localhost/*', '*://*.eragear.app/*'],
    main() {
        console.log("🌉 Eragear Bridge Loaded");

        // 1. Listen for commands from the Web App (window.postMessage)
        window.addEventListener('message', (event) => {
            // Security: Only accept messages from the same window
            if (event.source !== window) return;

            // Web App -> Extension
            if (event.data.type === 'ERAGEAR_REQUEST_SEARCH') {
                console.log("Bridge: Sending CMD_SEARCH to background", event.data.query);
                browser.runtime.sendMessage({
                    type: 'CMD_SEARCH',
                    query: event.data.query
                });
            }
        });

        // 2. Listen for messages from Extension Background/Popup
        browser.runtime.onMessage.addListener((message) => {
            // Extension -> Web App (SEARCH RESULTS)
            if (message.type === 'ERAGEAR_RECEIVE_SEARCH') {
                console.log("Bridge: Received SEARCH DATA from Extension", message.data);
                window.postMessage({
                    type: 'ERAGEAR_RECEIVE_SEARCH',
                    data: message.data
                }, '*');
            }

            // Extension -> Web App (READ CONTENT)
            if (message.type === 'ERAGEAR_RECEIVE_READ') {
                console.log("Bridge: Received CONTENT DATA from Extension", message.data);
                window.postMessage({
                    type: 'ERAGEAR_RECEIVE_READ',
                    data: message.data
                }, '*');
            }
        });
    },
});
