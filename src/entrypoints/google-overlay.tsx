import ReactDOM from 'react-dom/client';
// import { ContentScriptContext } from 'wxt/client';
import { browser } from 'wxt/browser';
import './overlay.css';

export default defineContentScript({
    matches: ['*://*.google.com/search*', '*://*.google.com.vn/search*'],
    cssInjectionMode: 'ui',

    async main(ctx: any) {
        // 1. Check if triggered by Eragear
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('ref') !== 'eragear') {
            console.log("Overlay: Not triggered by Eragear (missing ref=eragear)");
            return;
        }

        // 2. Create UI using Shadow Root
        const ui = await createShadowRootUi(ctx, {
            name: 'eragear-google-overlay',
            position: 'inline',
            onMount: (container) => {
                const wrapper = document.createElement('div');
                wrapper.className = 'eragear-overlay-wrapper';
                container.append(wrapper);

                const root = ReactDOM.createRoot(wrapper);
                root.render(<GoogleFloatingCard />);
                return root;
            },
            onRemove: (root) => {
                root?.unmount();
            },
        });

        ui.mount();
    },
});

// --- COMPONENT ---

function GoogleFloatingCard() {
    const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
    const [visible, setVisible] = useState(true);

    if (!visible) return null;

    const handleSend = async () => {
        setStatus('sending');
        try {
            const results = scrapeGoogleResults();

            // Find Eragear Tab and Send
            // We cannot use browser.tabs.sendMessage directly from Content Script to another Tab?
            // Actually, WXT might proxy it, but standard way is:
            // Content Script -> Runtime Message -> Background -> Tabs.sendMessage

            // Let's try sending to background "CMD_FORWARD_TO_APP"
            // But wait, our current architecture relies on "bridge.content.ts" listening to background messages.
            // So we need Background to broadcast "ERAGEAR_RECEIVE_SEARCH".

            // Let's send a message that the background script will pick up and forward to Eragear tabs.
            // We will define a new message type for this.

            await browser.runtime.sendMessage({
                type: 'CMD_FORWARD_SEARCH_RESULTS',
                data: results
            });

            setStatus('success');
            setTimeout(() => setVisible(false), 2000);
        } catch (e) {
            console.error(e);
            setStatus('error');
        }
    };

    if (status === 'success') {
        return (
            <div className="p-4 bg-green-500 text-white rounded-lg shadow-xl animate-fade-out w-300px">
                ✅ Sent to Eragear!
            </div>
        );
    }

    return (
        <div className="hand-card p-4 w-300px">
            <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-gray-800 flex items-center gap-2 text-sm">
                    <span className="bg-black text-white rounded-md px-1.5 py-0.5 text-xs">AI</span>
                    Eragear Copilot
                </h3>
                <button
                    type='button'
                onClick={() => setVisible(false)} className="text-gray-400 hover:text-gray-600 font-bold">✕</button>
            </div>

            <p className="text-sm text-gray-600 mb-4">
                I detected an active search session. Want to analyze these results?
            </p>

            <button
                type='button'
                onClick={handleSend}
                disabled={status === 'sending'}
                className="w-full bg-black text-white py-2 rounded-lg font-medium hover:bg-gray-800 transition text-sm flex justify-center items-center gap-2"
            >
                {status === 'sending' ? 'Sending...' : 'Send Results 🚀'}
            </button>

            {status === 'error' && <p className="text-red-500 text-xs mt-2">Failed to send. Is Eragear open?</p>}
        </div>
    );
}

// --- SCRAPER (Duplicated for isolation) ---
function scrapeGoogleResults() {
    const results: { title: string; url: string; snippet: string; }[] = [];
    const seenUrls = new Set<string>();

    const addResult = (title: string | null | undefined, url: string | null | undefined, snippet: string | null | undefined) => {
        if (!title || !url) return;
        try {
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
        } catch (e) { }
    };

    // Strategy 1: Standard Search Results (div.g)
    document.querySelectorAll('div.g').forEach((el) => {
        const titleEl = el.querySelector('h3');
        const linkEl = el.querySelector('a');
        const snippetEl = el.querySelector('div[style*="-webkit-line-clamp"]') || el.querySelector('div[data-sncf="1"]');
        addResult(titleEl?.textContent, linkEl?.getAttribute('href'), snippetEl?.textContent);
    });

    // Strategy 2: Video/Featured wrappers
    if (results.length < 3) {
        document.querySelectorAll('div[data-hveid], div.MjYud').forEach((el) => {
            const titleEl = el.querySelector('h3');
            const linkEl = el.querySelector('a');
            const snippetEl = el.querySelector('div.VwiC3b');
            addResult(titleEl?.textContent, linkEl?.getAttribute('href'), snippetEl?.textContent);
        });
    }

    // Strategy 3: "Nuclear" Fallback
    if (results.length < 3) {
        document.querySelectorAll('a').forEach((linkEl) => {
            const h3 = linkEl.querySelector('h3');
            if (h3) {
                const parent = linkEl.closest('div');
                const snippet = parent?.textContent?.substring(0, 150) || '';
                addResult(h3.textContent, linkEl.getAttribute('href'), snippet);
            }
        });
    }

    return results.slice(0, 10);
}
