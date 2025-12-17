import { Icons } from './Icons';
import { PropertyRow } from './PropertyRow';

interface ClipperModeProps {
    loading: boolean;
    metadata: any;
    setMetadata: (v: any) => void;
    markdownBody: string;
    setMarkdownBody: (v: string) => void;
    showProperties: boolean;
    setShowProperties: (v: boolean) => void;
    targetTabId: number | null;
    status: 'idle' | 'success' | 'copied' | 'error';
    onAction: (type: 'COPY' | 'SEND') => void;
}

export function ClipperMode({
    loading,
    metadata,
    setMetadata,
    markdownBody,
    setMarkdownBody,
    showProperties,
    setShowProperties,
    targetTabId,
    status,
    onAction
}: ClipperModeProps) {
    return (
        <div className="w-[400px] h-[600px] bg-paper-cream dot-grid text-ink-primary flex flex-col font-sans overflow-hidden border-2 border-ink-primary">

            {/* Main Scrollable Area */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-1">

                {/* Header / Properties Toggle */}
                <div className="mx-3 mt-4 mb-2">
                     <button
                        type="button"
                        onClick={() => setShowProperties(!showProperties)}
                        className="flex items-center gap-2 text-ink-secondary hover:text-accent-rose font-mali font-bold tracking-wide text-sm transition-colors"
                    >
                        {showProperties ? <Icons.ChevronDown /> : <Icons.ChevronRight />}
                        <span className="uppercase">Properties</span>
                        <div className="h-px bg-ink-secondary/30 flex-1 ml-2"></div>
                    </button>

                    {showProperties && !loading && (
                        <div className="mt-2 pl-1 pr-1 space-y-1.5 bg-paper-white/50 backdrop-blur-[2px] p-3 rounded-md border border-ink-primary/10 shadow-sm rotate-[-0.5deg]">
                            <PropertyRow icon={<Icons.Title />} label="title" value={metadata.title} onChange={(v: any) => setMetadata({ ...metadata, title: v })} />
                            <PropertyRow icon={<Icons.Link />} label="source" value={metadata.url} onChange={(v: any) => setMetadata({ ...metadata, url: v })} />
                            <PropertyRow icon={<Icons.User />} label="author" value={metadata.author} onChange={(v: any) => setMetadata({ ...metadata, author: v })} />
                            <PropertyRow icon={<Icons.Calendar />} label="published" value={metadata.published} onChange={(v: any) => setMetadata({ ...metadata, published: v })} />
                            <PropertyRow icon={<Icons.Calendar />} label="created" value={metadata.created} onChange={(v: any) => setMetadata({ ...metadata, created: v })} />
                            <PropertyRow icon={<Icons.Hash />} label="tags" value={metadata.tags} onChange={(v: any) => setMetadata({ ...metadata, tags: v })} />
                        </div>
                    )}
                </div>

                {/* Preview Content */}
                <div className="px-5 py-2">
                    <h2 className="text-3xl font-pacifico text-accent-rose mb-6 leading-tight drop-shadow-sm scribble-underline pb-2">
                        {loading ? "Loading..." : metadata.title}
                    </h2>
                    
                    {loading ? (
                        <div className="space-y-4 animate-pulse opacity-60">
                            <div className="h-4 bg-ink-secondary/20 rounded w-3/4"></div>
                            <div className="h-4 bg-ink-secondary/20 rounded w-full"></div>
                            <div className="h-4 bg-ink-secondary/20 rounded w-5/6"></div>
                        </div>
                    ) : (
                        <div className="relative group">                            
                            <textarea
                                value={markdownBody}
                                onChange={(e) => setMarkdownBody(e.target.value)}
                                className="w-full text-ink-primary bg-transparent resize-none h-[400px] text-lg font-patrick leading-8 outline-none pl-1 pr-2 -ml-1 placeholder:text-ink-secondary/40"
                                spellCheck={false}
                                placeholder="Start writing..."
                            />
                            {/* Subtle line decoration at the bottom of the textarea to hint scroll/continuation */}
                            <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-paper-cream to-transparent pointer-events-none opacity-50"></div>
                        </div>
                    )}
                </div>
            </div>

            {/* Footer Actions */}
            <div className="p-4 bg-paper-white border-t-2 border-ink-primary/20 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                <div className="flex gap-3 justify-center items-end">
                    <button
                        type="button"
                        onClick={() => onAction('COPY')}
                        className={`
                            flex-1 font-mali font-bold text-lg py-2.5 px-4 flex items-center justify-center gap-2 
                            hand-card hover:translate-y-[-2px] active:translate-y-[1px]
                            ${status === 'copied' ? 'bg-[#d1fae5] text-success border-success' : 'text-ink-primary'}
                        `}
                    >
                        {status === 'copied' ? (
                            <p>✓ Copied!</p>
                        ) : (
                            <p>Copy to Note</p>
                        )}
                    </button>

                    {targetTabId && (
                        <button
                            type="button"
                            onClick={() => onAction('SEND')}
                            className="bg-accent-blue/10 text-accent-blue p-3 hand-card hover:bg-accent-blue/20"
                            title="Send to Eragear AI"
                        >
                             {status === 'success' ? <span className="text-success font-bold text-xl">✓</span> : <Icons.Send className="w-6 h-6" />}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
