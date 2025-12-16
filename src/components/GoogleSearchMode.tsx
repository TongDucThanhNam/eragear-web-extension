import { Icons } from './Icons';

interface GoogleSearchModeProps {
    status: 'idle' | 'success' | 'copied' | 'error';
    targetTabId: number | null;
    onSend: () => void;
}

export function GoogleSearchMode({ status, targetTabId, onSend }: GoogleSearchModeProps) {
    return (
        <div className="w-[400px] bg-background text-text-main flex flex-col font-sans p-4">
            <h2 className="font-bold mb-4 border-b border-border pb-2 flex justify-between items-center text-text-main">
                Eragear Connector
                {status === 'success' && <span className="text-success text-sm">✔ Sent!</span>}
            </h2>

            <div className="bg-primary/10 p-4 rounded border border-primary/30 mb-4">
                <div className="flex items-center gap-2 mb-2 text-primary">
                    <Icons.Link />
                    <span className="text-sm font-semibold">Google Search Detected</span>
                </div>
                <p className="text-xs text-text-muted mb-4">
                    Send these search results back to Eragear to help the AI find the right information.
                </p>
                <button
                    onClick={onSend}
                    disabled={!targetTabId}
                    className="w-full bg-primary text-white py-2 rounded hover:bg-primary-hover transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Icons.Send />
                    {targetTabId ? "Send Results to Eragear" : "Eragear Tab Not Found"}
                </button>
            </div>

            {!targetTabId && (
                <div className="text-xs text-error mt-2">
                    Please open Eragear Web App in another tab to use this feature.
                </div>
            )}
        </div>
    );
}
