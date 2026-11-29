import { Check, RefreshCw, ShieldAlert, Sparkles, X } from 'lucide-react'

import { Button } from '@/components/ui/button'

import type { FontAccessStatus } from './options.hooks'

interface FontAccessCardProps {
    errorMessage: null | string
    familyCount: number
    fontCount: number
    onGrant: () => void
    status: FontAccessStatus
}

export function FontAccessCard({
    errorMessage,
    familyCount,
    fontCount,
    onGrant,
    status,
}: FontAccessCardProps) {
    return (
        <main className="rounded-xl border border-border bg-card p-6 shadow-sm">
            {status === 'checking' && (
                <p className="text-center text-sm text-muted-foreground">
                    Checking permissions…
                </p>
            )}
            {status === 'unsupported' && <UnsupportedPanel />}
            {status === 'idle' && <IdlePanel onGrant={onGrant} />}
            {status === 'loading' && <LoadingPanel />}
            {status === 'refresh-pending' && (
                <RefreshPendingPanel fontCount={fontCount} onGrant={onGrant} />
            )}
            {status === 'granted' && (
                <GrantedPanel
                    errorMessage={errorMessage}
                    familyCount={familyCount}
                    fontCount={fontCount}
                    onGrant={onGrant}
                />
            )}
            {status === 'denied' && (
                <DeniedPanel errorMessage={errorMessage} onGrant={onGrant} />
            )}
        </main>
    )
}

function DeniedPanel({
    errorMessage,
    onGrant,
}: {
    errorMessage: null | string
    onGrant: () => void
}) {
    return (
        <div className="flex flex-col items-center gap-4 text-center">
            <div className="flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <X className="size-5" />
            </div>
            <h2 className="text-base font-medium">Permission not granted</h2>
            <p className="text-sm text-muted-foreground">
                FontMapper cannot read your local fonts without permission. Try
                again or check Chrome's site settings.
            </p>
            {errorMessage && (
                <code className="rounded bg-muted px-2 py-1 text-[11px] text-muted-foreground">
                    {errorMessage}
                </code>
            )}
            <Button onClick={onGrant} size="sm">
                Try again
            </Button>
        </div>
    )
}

function GrantedPanel({
    errorMessage,
    familyCount,
    fontCount,
    onGrant,
}: {
    errorMessage: null | string
    familyCount: number
    fontCount: number
    onGrant: () => void
}) {
    return (
        <div className="flex flex-col items-center gap-4 text-center">
            <div className="flex size-10 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Check className="size-5" />
            </div>
            <h2 className="text-base font-medium">You're all set</h2>
            <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">
                    {familyCount}
                </span>{' '}
                font {familyCount === 1 ? 'family' : 'families'} (
                <span className="font-medium text-foreground">{fontCount}</span>{' '}
                styles) cached. Open the FontMapper popup on any site to start
                mapping.
            </p>
            <Button onClick={onGrant} size="sm" variant="outline">
                <RefreshCw className="mr-1.5 size-3.5" />
                Refresh font list
            </Button>
            {errorMessage && (
                <code className="rounded bg-muted px-2 py-1 text-[11px] text-muted-foreground">
                    {errorMessage}
                </code>
            )}
            <p className="max-w-sm text-[11px] leading-relaxed text-muted-foreground">
                Fonts missing? Chrome scans your system only once per browser
                session — quit Chrome completely, reopen it, then refresh here.
                Fonts handled by a font manager need to be active before Chrome
                starts.
            </p>
        </div>
    )
}

function IdlePanel({ onGrant }: { onGrant: () => void }) {
    return (
        <div className="flex flex-col items-center gap-4 text-center">
            <Sparkles className="size-8 text-primary" />
            <h2 className="text-base font-medium">One-time font access</h2>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                Click below and Chrome will ask if FontMapper can view the fonts
                installed on your computer. Nothing leaves your device — the
                list is cached locally so swaps are instant.
            </p>
            <Button className="mt-2" onClick={onGrant} size="lg">
                Grant font access
            </Button>
        </div>
    )
}

function LoadingPanel() {
    return (
        <div className="flex flex-col items-center gap-3 text-center">
            <RefreshCw className="size-6 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">
                Waiting for permission…
            </p>
        </div>
    )
}

function RefreshPendingPanel({
    fontCount,
    onGrant,
}: {
    fontCount: number
    onGrant: () => void
}) {
    return (
        <div className="flex flex-col items-center gap-4 text-center">
            <RefreshCw className="size-8 text-primary" />
            <h2 className="text-base font-medium">Rescan your fonts</h2>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                Chrome hands over your font list only right after a click, so
                press the button below to rescan.{' '}
                <span className="font-medium text-foreground">{fontCount}</span>{' '}
                styles are cached right now.
            </p>
            <Button className="mt-2" onClick={onGrant} size="lg">
                <RefreshCw className="mr-1.5 size-4" />
                Rescan fonts
            </Button>
        </div>
    )
}

function UnsupportedPanel() {
    return (
        <div className="flex flex-col items-center gap-3 text-center">
            <ShieldAlert className="size-8 text-destructive" />
            <h2 className="text-base font-medium">Browser not supported</h2>
            <p className="text-sm text-muted-foreground">
                FontMapper needs the Local Font Access API, available in Chrome
                103 or later. Please update your browser.
            </p>
        </div>
    )
}
