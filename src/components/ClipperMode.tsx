import { Icons } from "./Icons";
import { PropertyRow } from "./PropertyRow";

interface ClipperModeProps {
	loading: boolean;
	metadata: any;
	setMetadata: (v: any) => void;
	markdownBody: string;
	setMarkdownBody: (v: string) => void;
	showProperties: boolean;
	setShowProperties: (v: boolean) => void;
	targetTabId: number | null;
	status: "idle" | "success" | "copied" | "error";
	onAction: (type: "COPY" | "SEND") => void;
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
	onAction,
}: ClipperModeProps) {
	return (
		<div className="w-[400px] h-[600px] bg-paper-cream dot-grid text-ink-primary flex flex-col font-sans overflow-hidden border-2 border-ink-primary">
			{/* Header with Properties Toggle */}
			<div className="flex-shrink-0 bg-paper-white/40 border-b border-ink-primary/10 px-4 py-2">
				<button
					type="button"
					onClick={() => setShowProperties(!showProperties)}
					className="flex items-center gap-2 text-ink-secondary hover:text-accent-rose font-mali font-bold tracking-wide text-xs transition-colors duration-200 group"
				>
					<span className="transition-transform duration-200 group-hover:scale-110">
						{showProperties ? <Icons.ChevronDown /> : <Icons.ChevronRight />}
					</span>
					<span className="uppercase">Properties</span>
					<div className="h-px bg-ink-secondary/30 flex-1 ml-2"></div>
				</button>

				{showProperties && !loading && (
					<div className="mt-1 pt-1 border-t border-ink-primary/10 space-y-0.5">
						<PropertyRow
							icon={<Icons.Title />}
							label="title"
							value={metadata.title}
							onChange={(v: string) => setMetadata({ ...metadata, title: v })}
						/>
						<PropertyRow
							icon={<Icons.Link />}
							label="source"
							value={metadata.url}
							onChange={(v: string) => setMetadata({ ...metadata, url: v })}
						/>
						<PropertyRow
							icon={<Icons.User />}
							label="author"
							value={metadata.author}
							onChange={(v: string) => setMetadata({ ...metadata, author: v })}
						/>
						<PropertyRow
							icon={<Icons.Calendar />}
							label="published"
							value={metadata.published}
							onChange={(v: string) =>
								setMetadata({ ...metadata, published: v })
							}
						/>
						<PropertyRow
							icon={<Icons.Calendar />}
							label="created"
							value={metadata.created}
							onChange={(v: string) => setMetadata({ ...metadata, created: v })}
						/>
						<PropertyRow
							icon={<Icons.Hash />}
							label="tags"
							value={metadata.tags}
							onChange={(v: string) => setMetadata({ ...metadata, tags: v })}
						/>
					</div>
				)}
			</div>

			{/* Textarea - Only scrollable area */}
			{loading ? (
				<div className="space-y-3 animate-pulse opacity-60">
					<div className="h-3 bg-ink-secondary/20 rounded w-3/4"></div>
					<div className="h-3 bg-ink-secondary/20 rounded w-full"></div>
					<div className="h-3 bg-ink-secondary/20 rounded w-5/6"></div>
					<div className="h-3 bg-ink-secondary/20 rounded w-4/5"></div>
				</div>
			) : (
				<textarea
					value={markdownBody}
					onChange={(e) => setMarkdownBody(e.target.value)}
					className="w-full h-full p-3 text-ink-primary bg-transparent resize-none text-xs font-patrick leading-5 outline-none placeholder:text-ink-secondary/40 focus:bg-paper-cream/30 transition-colors duration-200"
					spellCheck={false}
					placeholder="Preview will appear here..."
				/>
			)}

			{/* Footer Actions */}
			<div className="flex-shrink-0 p-2 bg-paper-white border-t-2 border-ink-primary/20 shadow-lg">
				<div className="flex gap-2">
					<button
						type="button"
						onClick={() => onAction("COPY")}
						disabled={!markdownBody}
						className={`
                            flex-1 font-mali font-bold text-xs py-2 px-3 flex items-center justify-center gap-2 
                            hand-card transition-all duration-200
                            ${
															status === "copied"
																? "bg-[#d1fae5] text-success border-success status-success"
																: markdownBody
																	? "text-ink-primary"
																	: "text-ink-secondary/40 opacity-50 cursor-not-allowed border-ink-secondary/20"
														}
                        `}
					>
						{status === "copied" ? (
							<>
								<span>✓</span>
								<p>Copied</p>
							</>
						) : (
							<>
								<Icons.Copy className="w-3 h-3" />
								<p>Copy</p>
							</>
						)}
					</button>

					{targetTabId && (
						<button
							type="button"
							onClick={() => onAction("SEND")}
							disabled={!markdownBody}
							className={`
								font-mali font-bold py-2 px-2 hand-card transition-all duration-200
								${
									status === "success"
										? "bg-[#d1fae5] text-success border-success status-success"
										: markdownBody
											? "bg-accent-blue/20 text-accent-blue"
											: "bg-ink-secondary/5 text-ink-secondary/40 opacity-50 cursor-not-allowed border-ink-secondary/20"
								}
							`}
							title={targetTabId ? "Send to Eragear" : "Eragear tab not found"}
						>
							{status === "success" ? (
								<span>✓</span>
							) : (
								<Icons.Send className="w-4 h-4" />
							)}
						</button>
					)}
				</div>
			</div>
		</div>
	);
}
