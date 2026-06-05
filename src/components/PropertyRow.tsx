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
    <div className="group flex items-center gap-2 border border-transparent bg-background/40 px-2 py-1.5 transition-all duration-500 hover:border-foreground/12 hover:bg-background/75">
      <div className="w-4 flex-shrink-0 text-muted-fg transition-all duration-500 group-hover:text-accent">
        {icon}
      </div>
      <div className="min-w-[50px] text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-fg">
        {label}
      </div>
      <input
        className="w-full truncate border-b border-foreground/10 bg-transparent pb-1 text-xs text-foreground outline-none transition-all duration-500 placeholder:text-muted-fg/35 focus:border-accent/70"
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`${label}...`}
      />
    </div>
  );
}
