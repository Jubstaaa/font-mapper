import { RefreshCw, RotateCcw } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

interface PopupFooterProps {
    familyCount: number
    mappedCount: number
    onRefreshFonts: () => void
    onReset: () => Promise<void>
    styleCount: number
    totalCount: number
}

export function PopupFooter({
    familyCount,
    mappedCount,
    onRefreshFonts,
    onReset,
    styleCount,
    totalCount,
}: PopupFooterProps) {
    return (
        <>
            <Separator />
            <footer className="flex items-center justify-between px-3 py-2">
                <span className="text-[11px] text-muted-foreground">
                    {totalCount} font{totalCount === 1 ? '' : 's'} detected
                </span>
                <Button
                    className="h-7 px-2 text-[11px]"
                    disabled={mappedCount === 0}
                    onClick={() => void onReset()}
                    size="sm"
                    variant="ghost">
                    <RotateCcw className="mr-1 size-3" />
                    Reset site
                </Button>
            </footer>
            <button
                className="flex w-full items-center justify-center gap-1 border-t border-border/60 bg-muted/30 py-1.5 text-[10px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                onClick={onRefreshFonts}
                type="button">
                <RefreshCw className="size-2.5" />
                Refresh local fonts ({familyCount} families · {styleCount}{' '}
                styles)
            </button>
        </>
    )
}
