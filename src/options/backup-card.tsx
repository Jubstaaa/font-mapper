import type { RefObject } from 'react'

import { Download, Trash2, Upload } from 'lucide-react'

import { Alert, AlertDescription } from '@/components/ui/alert'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

import type { BackupMessage } from './options.hooks'

interface BackupCardProps {
    backupMessage: BackupMessage
    importInputRef: RefObject<HTMLInputElement | null>
    onExport: () => Promise<void>
    onImportFile: (file: File) => Promise<void>
    onReset: () => Promise<void>
}

export function BackupCard({
    backupMessage,
    importInputRef,
    onExport,
    onImportFile,
    onReset,
}: BackupCardProps) {
    return (
        <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
                <Download className="size-4 text-muted-foreground" />
                <h2 className="text-base font-medium">Backup &amp; restore</h2>
            </div>
            <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
                Save your font mappings to a JSON file, move them to another
                computer, or wipe them clean.
            </p>
            <div className="flex flex-col gap-3">
                <div className="grid grid-cols-2 gap-2">
                    <Button
                        onClick={() => void onExport()}
                        size="sm"
                        variant="outline">
                        <Download className="mr-1.5 size-3.5" />
                        Export mappings
                    </Button>
                    <Button
                        onClick={() => importInputRef.current?.click()}
                        size="sm"
                        variant="outline">
                        <Upload className="mr-1.5 size-3.5" />
                        Import mappings
                    </Button>
                </div>
                <Separator />
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button
                            className="w-full border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive dark:border-destructive/60"
                            size="sm"
                            variant="outline">
                            <Trash2 className="mr-1.5 size-3.5" />
                            Clear all mappings
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>
                                Clear all mappings?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                                Delete all font mappings on every site? This
                                cannot be undone.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                                onClick={() => void onReset()}
                                variant="destructive">
                                Delete all
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
                <input
                    accept="application/json,.json"
                    className="hidden"
                    onChange={e => {
                        const file = e.target.files?.[0]
                        const input = e.target
                        void (async () => {
                            if (file) await onImportFile(file)
                            input.value = ''
                        })()
                    }}
                    ref={importInputRef}
                    type="file"
                />
            </div>
            {backupMessage && (
                <Alert
                    className={cn(
                        'mt-3 px-3 py-2 text-[11px]',
                        backupMessage.tone === 'ok' &&
                            'text-emerald-700 dark:text-emerald-400'
                    )}
                    role="status"
                    variant={
                        backupMessage.tone === 'ok' ? 'default' : 'destructive'
                    }>
                    <AlertDescription className="text-inherit">
                        {backupMessage.text}
                    </AlertDescription>
                </Alert>
            )}
            <p className="mt-3 text-[11px] text-muted-foreground">
                Import replaces all current mappings with the file's contents.
            </p>
        </section>
    )
}
