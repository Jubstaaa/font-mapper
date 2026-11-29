import { RefreshCw } from 'lucide-react'

interface StaleFontsBannerProps {
    onRefresh: () => void
}

export function StaleFontsBanner({ onRefresh }: StaleFontsBannerProps) {
    return (
        <button
            className="flex w-full items-center justify-between gap-2 border-b border-amber-500/30 bg-amber-500/10 px-3 py-2 text-left text-[11px] text-amber-900 transition-colors hover:bg-amber-500/15 dark:text-amber-200"
            onClick={onRefresh}
            type="button">
            <span className="leading-tight">
                Update font list to enable{' '}
                <strong className="font-semibold">Bold</strong> and{' '}
                <strong className="font-semibold">Italic</strong> toggles.
            </span>
            <span className="flex shrink-0 items-center gap-1 font-medium underline-offset-2 hover:underline">
                <RefreshCw className="size-3" />
                Update
            </span>
        </button>
    )
}
