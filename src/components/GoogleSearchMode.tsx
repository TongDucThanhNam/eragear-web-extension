import { Icons } from "./Icons";

interface GoogleSearchModeProps {
	status: "idle" | "success" | "copied" | "error";
	targetTabId: number | null;
	onSend: () => void;
}

export function GoogleSearchMode({
	status,
	targetTabId,
	onSend,
}: GoogleSearchModeProps) {
	return (
		<div className="w-[400px] min-h-[420px] bg-paper-cream dot-grid text-ink-primary flex flex-col font-sans p-6 overflow-hidden border-2 border-ink-primary relative">
			<div className="flex items-start justify-between mb-8">
				<h2 className="font-pacifico text-3xl text-accent-rose drop-shadow-sm">
					Eragear Connector
				</h2>
				{status === "success" && (
					<div className="animate-bounce">
						<span className="font-mali text-success text-2xl font-bold status-success">
							✓
						</span>
					</div>
				)}
			</div>

			<div className="bg-paper-white hand-card p-6 mb-6 relative z-10 flex-1 flex flex-col">
				<div className="flex items-center gap-3 mb-4 pb-3 border-b-2 border-ink-primary/20">
					<div className="text-accent-blue text-xl">
						<Icons.Link className="w-6 h-6" />
					</div>
					<span className="font-mali font-bold text-lg text-ink-primary">
						Google Search Detected
					</span>
				</div>

				<div className="flex-1 flex flex-col justify-between">
					<p className="font-patrick text-base leading-7 text-ink-primary mb-6">
						Found search results on this page. Send them to Eragear to help your
						AI assistant provide better context.
					</p>

					<div className="space-y-2 mb-6 text-ink-secondary/70 text-sm font-patrick">
						<div className="flex items-start gap-2">
							<span className="text-accent-rose font-bold mt-0.5">•</span>
							<span>
								Results will be organized and sent to your Eragear workspace
							</span>
						</div>
						<div className="flex items-start gap-2">
							<span className="text-accent-rose font-bold mt-0.5">•</span>
							<span>AI can reference these results while helping you</span>
						</div>
					</div>

					<button
						type="button"
						onClick={onSend}
						disabled={!targetTabId}
						className={`
                            w-full py-3 px-4 flex items-center justify-center gap-3 transition-all
                            font-mali font-bold text-lg rounded-2xl
                            ${
															targetTabId
																? "hand-card bg-paper-cream border-ink-primary text-ink-primary hover:shadow-[6px_6px_0px_#1F2937] active:shadow-[2px_2px_0px_#1F2937]"
																: "bg-paper-white border-2 border-ink-secondary/30 text-ink-secondary/50 cursor-not-allowed opacity-50"
														}
                        `}
					>
						<Icons.Send className={targetTabId ? "text-accent-rose" : ""} />
						{targetTabId ? "Send Results" : "Eragear Tab Not Found"}
					</button>
				</div>
			</div>

			{!targetTabId && (
				<div className="text-center mt-auto slide-in">
					<div className="bg-accent-rose/10 border-2 border-accent-rose/30 rounded-xl p-3">
						<p className="font-patrick text-base text-accent-rose font-semibold">
							❗ Please open Eragear Web App in a tab
						</p>
						<p className="font-patrick text-sm text-ink-secondary mt-1">
							Visit eragear.app to get started
						</p>
					</div>
				</div>
			)}

			{status === "success" && (
				<div className="text-center mt-auto slide-in">
					<div className="bg-[#d1fae5] border-2 border-success rounded-xl p-2">
						<p className="font-mali font-bold text-success text-sm">
							✓ Results sent successfully!
						</p>
					</div>{" "}
				</div>
			)}
		</div>
	);
}
