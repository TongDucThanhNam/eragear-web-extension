import { browser } from 'wxt/browser';

export default defineContentScript({
    matches: ['*://*.google.com/search*', '*://*.google.com.vn/search*'],
    main() {
        console.log("🔎 Eragear Google Scraper Loaded");

        browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
            if (message.type === 'CMD_SCRAPE_GOOGLE') {
                console.log("🔎 Received scraping command");

                const results: { title: string; url: string; snippet: string; }[] = [];
                const seenUrls = new Set<string>();

                // Helper to add result safely
                const addResult = (title: string | null | undefined, url: string | null | undefined, snippet: string | null | undefined) => {
                    if (!title || !url) return;

                    // Clean URL
                    try {
                        // Handle Google's redirect links if any, though usually direct in search results
                        if (url.startsWith('/url?q=')) {
                            url = new URLSearchParams(url.split('?')[1]).get('q');
                        }
                        if (!url || !url.startsWith('http')) return;
                        if (seenUrls.has(url)) return;

                        results.push({
                            title: title.trim(),
                            url: url,
                            snippet: (snippet || '').trim()
                        });
                        seenUrls.add(url);
                    } catch (e) {
                        // Ignore invalid URLs
                    }
                };

                // Strategy 1: Standard Search Results (div.g)
                document.querySelectorAll('div.g').forEach((el) => {
                    const titleEl = el.querySelector('h3');
                    const linkEl = el.querySelector('a');
                    const snippetEl = el.querySelector('div[style*="-webkit-line-clamp"]') || el.querySelector('div[data-sncf="1"]');
                    addResult(titleEl?.textContent, linkEl?.getAttribute('href'), snippetEl?.textContent);
                });

                // Strategy 2: Video/Featured wrappers (often missing div.g)
                if (results.length < 3) {
                    document.querySelectorAll('div[data-hveid], div.MjYud').forEach((el) => {
                        const titleEl = el.querySelector('h3');
                        const linkEl = el.querySelector('a');
                        const snippetEl = el.querySelector('div.VwiC3b'); // Another common snippet class
                        addResult(titleEl?.textContent, linkEl?.getAttribute('href'), snippetEl?.textContent);
                    });
                }

                // Strategy 3: "Nuclear" Fallback - Find ANY link with an H3 inside
                if (results.length < 3) {
                    document.querySelectorAll('a').forEach((linkEl) => {
                        const h3 = linkEl.querySelector('h3');
                        if (h3) {
                            // Try to find a snippet nearby
                            // Go up to parent, then look for common snippet patterns
                            const parent = linkEl.closest('div');
                            const snippet = parent?.textContent?.substring(0, 150) || ''; // Rough fallback
                            addResult(h3.textContent, linkEl.getAttribute('href'), snippet);
                        }
                    });
                }

                console.log(`🔎 Scraped ${results.length} results`);
                sendResponse(results.slice(0, 10)); // Limit to top 10
            }
        });
    },
});
