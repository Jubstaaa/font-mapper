import { Badge } from '@/components/ui/badge'

interface PopupHeaderProps {
    hostname: string
    mappedCount: number
    showCount: boolean
    sourceCount: number
}

export function PopupHeader({
    hostname,
    mappedCount,
    showCount,
    sourceCount,
}: PopupHeaderProps) {
    return (
        <header className="border-b border-white/5 bg-gradient-to-br from-neutral-900 via-neutral-900 to-neutral-800 px-4 py-3.5 text-neutral-50">
            <div className="flex items-center gap-2.5">
                <img
                    alt=""
                    className="size-6 shrink-0 rounded-md ring-1 ring-white/10"
                    src="/icon-128.png"
                />
                <h1 className="text-sm font-semibold tracking-tight">
                    FontMapper
                </h1>
                {showCount && (
                    <Badge
                        className="ml-auto h-5 border-0 bg-white/10 px-1.5 text-[10px] font-medium text-white/85"
                        variant="secondary">
                        {mappedCount}/{sourceCount} mapped
                    </Badge>
                )}
            </div>
            <p
                className="mt-1 truncate text-[11px] text-neutral-400"
                title={hostname}>
                {hostname || '—'}
            </p>
        </header>
    )
}
