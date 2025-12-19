export function PropertyRow({
	icon,
	label,
	value,
	onChange,
}: {
	icon: React.ReactNode;
	label: string;
	value: string;
	onChange: (v: string) => void;
}) {
	return (
		<div className="flex items-center gap-1.5 group px-1.5 py-0.5 rounded transition-colors hover:bg-paper-cream/40">
			<div className="text-ink-secondary w-4 flex-shrink-0 group-hover:text-accent-rose transition-colors">
				{icon}
			</div>
			<div className="text-ink-secondary text-[10px] font-mali font-semibold min-w-[50px] uppercase tracking-tight">
				{label}
			</div>
			<input
				className="bg-transparent text-ink-primary text-xs border-b border-transparent focus:border-accent-rose pb-0.5 transition-all duration-200 truncate w-full outline-none placeholder:text-ink-secondary/30 font-patrick"
				value={value || ""}
				onChange={(e) => onChange(e.target.value)}
				placeholder={`${label}...`}
			/>
		</div>
	);
}
