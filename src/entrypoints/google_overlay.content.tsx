import ReactDOM from 'react-dom/client';
// import { ContentScriptContext } from 'wxt/client';
import { browser } from 'wxt/browser';
import './overlay.css';

export default defineContentScript({
    matches: ['*://*.google.com/search*', '*://*.google.com.vn/search*'],
    cssInjectionMode: 'ui',

    async main(ctx: any) {
        // 1. Check if triggered by Eragear (or if session persists)
        const urlParams = new URLSearchParams(window.location.search);
        const isEragearTrigger = urlParams.get('utm_source') === 'eragear.app';

        // Persist session if triggered
        if (isEragearTrigger) {
            sessionStorage.setItem('eragear_active', 'true');
        }

        const isActiveSession = sessionStorage.getItem('eragear_active') === 'true';

        if (!isActiveSession) {
            console.log("Overlay: Not an active Eragear session.");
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

            await browser.runtime.sendMessage({
                type: 'CMD_FORWARD_SEARCH_RESULTS',
                data: results
            });

            setStatus('success');

            // Auto-reset to idle after 5 seconds
            setTimeout(() => {
                setStatus('idle');
            }, 5000);

        } catch (e) {
            console.error(e);
            setStatus('error');
            setTimeout(() => setStatus('idle'), 3000);
        }
    };

    return (
        <div className="fixed bottom-8 right-8 z-[9999] animate-slide-in pointer-events-none">
            {/* 
                Wrapper is pointer-events-none so it doesn't block clicks around the note. 
                The note itself will re-enable pointer-events.
            */}
            
            {/* Sticky Note Component */}
            <div className="sticky-note pointer-events-auto w-auto max-w-[260px] sm:max-w-[280px] shadow-xl !p-5 !min-h-0">
                
                {/* Header */}
                <div className="flex items-start justify-between mb-3 relative z-10">
                    <div className="flex items-center gap-2">
                        {/* Smaller, simpler logo for sticky note vibe */}
                        <div className="text-xl animate-bounce-slow">📌</div>
                        <div className="flex flex-col">
                            <h3 className="font-pacifico text-ink-primary text-lg leading-none">Copilot</h3>
                            <span className="font-mali text-ink-secondary text-[9px] uppercase tracking-wider">Web Assistant</span>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setVisible(false)}
                        className="text-ink-secondary hover:text-accent-rose transition-colors p-1"
                        aria-label="Close"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <title>Close</title>
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Content */}
                <div className="mb-4 font-patrick text-base text-ink-primary leading-snug">
                    <p>
                        Looks like you're researching! Send these <span className="hl-pink font-bold rounded-sm px-1">search results</span> to Eragear?
                    </p>
                </div>

                {/* Actions */}
                <button
                    type="button"
                    onClick={handleSend}
                    disabled={status === 'sending' || status === 'success'}
                    className={`w-full relative border-[2px] border-slate-800 font-mali font-bold text-base py-1.5 px-3 transition-transform duration-200 active:scale-95
                        ${status === 'success' 
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-800' 
                            : 'bg-white text-ink-primary hover:bg-slate-50'
                        }
                        /* Hand-drawn button rounding */
                        rounded-[255px_15px_225px_15px/15px_225px_15px_255px]
                        shadow-[2px_2px_0px_rgba(0,0,0,0.8)]
                    `}
                >
                    <div className="flex items-center justify-center gap-2">
                        {status === 'sending' && (
                            <>
                                <svg className="animate-spin -ml-1 h-4 w-4 text-ink-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <title>Sending...</title>
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <span>Sending...</span>
                            </>
                        )}

                        {status === 'success' && (
                            <span>Sent! ✨</span>
                        )}

                        {status === 'idle' && (
                            <>
                                <span>Yes, save it!</span>
                                <svg className="w-4 h-4 stroke-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <title>Send</title>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6"></path>
                                </svg>
                            </>
                        )}

                        {status === 'error' && (
                            <span>Error 😔</span>
                        )}
                    </div>
                </button>
            </div>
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
