import { Loader2, RefreshCw, Type } from 'lucide-react'

import { Button } from '@/components/ui/button'

import type { PopupStatus } from './use-popup-session'

interface PopupStatusPanelProps {
    hostname: string
    onAllowSite: () => void
    onOpenOptions: () => void
    onReload: () => void
    sourceCount: number
    status: PopupStatus
}

export function PopupStatusPanel({
    hostname,
    onAllowSite,
    onOpenOptions,
    onReload,
    sourceCount,
    status,
}: PopupStatusPanelProps) {
    return (
        <>
            {status === 'loading' && (
                <div className="flex flex-col items-center justify-center gap-2 py-12 text-muted-foreground">
                    <Loader2 className="size-4 animate-spin" />
                    <p className="text-xs">Scanning fonts…</p>
                </div>
            )}

            {status === 'restricted' && (
                <div className="flex flex-col items-center justify-center gap-2 px-8 py-12 text-center text-muted-foreground">
                    <Type className="size-5" />
                    <p className="text-xs leading-relaxed">
                        FontMapper only works on regular http(s) pages.
                    </p>
                </div>
            )}

            {status === 'no-script' && (
                <div className="flex flex-col items-center justify-center gap-3 px-8 py-12 text-center">
                    <Type className="size-5 text-muted-foreground" />
                    <p className="text-xs leading-relaxed text-muted-foreground">
                        Reload this tab to enable FontMapper on this page.
                    </p>
                    <Button
                        className="h-7 text-[11px]"
                        size="sm"
                        variant="outline"
                        onClick={onReload}>
                        <RefreshCw className="mr-1 size-3" />
                        Reload tab
                    </Button>
                </div>
            )}

            {status === 'site-access' && (
                <div className="flex flex-col items-center justify-center gap-3 px-6 py-10 text-center">
                    <Type className="size-5 text-muted-foreground" />
                    <p className="max-w-[260px] text-xs leading-relaxed text-muted-foreground">
                        Allow FontMapper to read and change {hostname} so it can
                        detect its fonts and apply your mappings on every visit.
                    </p>
                    <Button
                        className="h-7 text-[11px]"
                        size="sm"
                        onClick={onAllowSite}>
                        Allow on {hostname}
                    </Button>
                </div>
            )}

            {status === 'permission-required' && (
                <div className="flex flex-col items-center justify-center gap-3 px-6 py-10 text-center">
                    <Type className="size-5 text-muted-foreground" />
                    <p className="max-w-[260px] text-xs leading-relaxed text-muted-foreground">
                        Open settings to grant access to your local fonts. This
                        is a one-time setup.
                    </p>
                    <Button
                        className="h-7 text-[11px]"
                        size="sm"
                        onClick={onOpenOptions}>
                        Open settings
                    </Button>
                </div>
            )}

            {status === 'ready' && sourceCount === 0 && (
                <div className="flex flex-col items-center justify-center gap-2 px-8 py-12 text-center text-muted-foreground">
                    <Type className="size-5" />
                    <p className="text-xs">No fonts detected on this page.</p>
                </div>
            )}
        </>
    )
}
