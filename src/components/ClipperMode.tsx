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
        <div className="w-[400px] h-[600px] bg-background text-text-main flex flex-col font-sans">

            {/* Header */}
            <div className="h-10 flex items-center justify-between px-3 border-b border-border bg-surface text-text-muted">
                <div className="flex items-center gap-2 hover:text-text-main cursor-pointer transition-colors">
                    <span className="text-xs font-semibold">Default</span>
                    <Icons.ChevronDown />
                </div>
                <div className="flex items-center gap-3">
                    <button className="hover:text-text-main"><Icons.Sidebar /></button>
                    <button className="hover:text-text-main"><Icons.Settings /></button>
                </div>
            </div>

            {/* Main Scrollable Area */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">

                {/* Properties Section */}
                <div className="border-b border-border">
                    <button
                        onClick={() => setShowProperties(!showProperties)}
                        className="flex items-center gap-1 w-full px-3 py-2 text-text-muted hover:text-text-main text-xs uppercase font-bold tracking-wider"
                    >
                        {showProperties ? <Icons.ChevronDown /> : <Icons.ChevronRight />}
                        Properties
                    </button>

                    {showProperties && !loading && (
                        <div className="px-3 pb-3 space-y-2">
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
                <div className="p-3">
                    <h2 className="text-xl font-bold text-text-main mb-4 leading-tight">
                        {loading ? "Loading..." : metadata.title}
                    </h2>
                    {loading ? (
                        <div className="space-y-2 animate-pulse">
                            <div className="h-4 bg-surface rounded w-3/4"></div>
                            <div className="h-4 bg-surface rounded w-full"></div>
                            <div className="h-4 bg-surface rounded w-5/6"></div>
                        </div>
                    ) : (
                        <textarea
                            value={markdownBody}
                            onChange={(e) => setMarkdownBody(e.target.value)}
                            className="w-full text-text-muted bg-transparent resize-none h-[300px] text-sm font-mono leading-relaxed outline-none"
                            spellCheck={false}
                        />
                    )}
                </div>
            </div>

            {/* Footer Actions */}
            <div className="p-3 border-t border-border bg-surface mt-auto space-y-3">
                <div className="grid grid-cols-2 gap-2">
                    <div className="bg-input rounded px-3 py-2 text-xs text-text-muted border border-border flex items-center justify-between cursor-not-allowed opacity-50">
                        <span>Second Brain</span>
                        <Icons.ChevronDown />
                    </div>
                    <div className="bg-input rounded px-3 py-2 text-xs text-text-muted border border-border flex items-center justify-between cursor-not-allowed opacity-50">
                        <span>Clippings</span>
                        <Icons.ChevronDown />
                    </div>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={() => onAction('COPY')}
                        className="flex-1 bg-primary hover:bg-primary-hover text-white font-semibold py-2.5 rounded flex items-center justify-center gap-2 transition-colors relative"
                    >
                        {status === 'copied' ? (
                            <><span>✓ Copied!</span></>
                        ) : (
                            <><span>Copy to clipboard</span></>
                        )}
                    </button>

                    {targetTabId && (
                        <button
                            onClick={() => onAction('SEND')}
                            className="px-4 bg-surface border border-border hover:border-text-muted text-text-main rounded flex items-center justify-center gap-2 transition-all"
                            title="Send to Eragear AI"
                        >
                            {status === 'success' ? <span className="text-success">✓</span> : <Icons.Send />}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
