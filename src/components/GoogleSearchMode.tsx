import { Icons } from './Icons';

interface GoogleSearchModeProps {
    status: 'idle' | 'success' | 'copied' | 'error';
    targetTabId: number | null;
    onSend: () => void;
}

export function GoogleSearchMode({ status, targetTabId, onSend }: GoogleSearchModeProps) {
    return (
        <div className="w-[400px] min-h-[400px] bg-paper-cream dot-grid text-ink-primary flex flex-col font-sans p-5 overflow-hidden border-2 border-ink-primary relative">
            
            <h2 className="font-pacifico text-3xl text-accent-rose mb-6 pb-2 flex justify-between items-end">
                Eragear Connector
                {status === 'success' && <span className="font-mali text-success text-base font-bold animate-pulse">✔ Sent!</span>}
            </h2>

            <div className="bg-paper-white hand-card p-5 mb-6 relative z-10">
                
                <div className="flex items-center gap-3 mb-3 text-ink-primary border-b-2 border-ink-primary/10 pb-2 border-dashed">
                    <div className="text-accent-blue"><Icons.Link className="w-5 h-5" /></div>
                    <span className="font-mali font-bold text-lg">Google Search Detected</span>
                </div>
                
                <p className="font-patrick text-lg leading-6 text-ink-primary mb-6">
                    Found search results. Send them to Eragear to help the AI.
                </p>

                <button
                    type="button"
                    onClick={onSend}
                    disabled={!targetTabId}
                    className={`
                        w-full py-3 px-4 rounded flex items-center justify-center gap-3 transition-all
                        font-mali font-bold text-lg
                        ${targetTabId 
                            ? 'bg-paper-cream border-2 border-ink-primary shadow-[2px_2px_0px_#1F2937] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_#1F2937] active:translate-y-[1px] active:shadow-[1px_1px_0px_#1F2937] text-ink-primary' 
                            : 'bg-paper-white border-2 border-ink-secondary/30 text-ink-secondary/50 cursor-not-allowed'}
                    `}
                >
                    <Icons.Send className={targetTabId ? "text-accent-rose" : ""} />
                    {targetTabId ? "Send Results" : "Eragear Tab Not Found"}
                </button>
            </div>

            {!targetTabId && (
                <div className="text-center mt-auto mb-2">
                    <p className="font-patrick text-xl text-accent-rose">
                        Please open Eragear Web App!
                    </p>
                </div>
            )}
        </div>
    );
}
