import { Icons } from './Icons';

export function PropertyRow({ icon, label, value, onChange }: { icon: React.ReactNode, label: string, value: string, onChange: (v: string) => void }) {
    return (
        <div className="flex items-center gap-3 group">
            <div className="text-text-muted w-4 flex-shrink-0">{icon}</div>
            <div className="text-text-muted text-xs min-w-[60px]">{label}</div>
            <input
                className="bg-transparent text-text-main text-sm border-b border-transparent focus:border-primary pb-0.5 transition-colors truncate w-full outline-none"
                value={value || ''}
                onChange={(e) => onChange(e.target.value)}
            />
        </div>
    )
}
