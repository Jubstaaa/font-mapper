import { BackupCard } from './backup-card'
import { FontAccessCard } from './font-access-card'
import { useBackupActions, useFontAccess } from './options.hooks'

export function Options() {
    const { errorMessage, familyCount, fontCount, handleGrant, status } =
        useFontAccess()
    const {
        backupMessage,
        handleExport,
        handleImportFile,
        handleReset,
        importInputRef,
    } = useBackupActions()

    return (
        <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100 dark:from-neutral-950 dark:to-neutral-900">
            <div className="mx-auto flex max-w-xl flex-col gap-8 px-6 py-12">
                <header className="flex flex-col items-center gap-4 text-center">
                    <img
                        alt=""
                        className="size-16 rounded-2xl ring-1 ring-black/5 dark:ring-white/10"
                        src="/icon-128.png"
                    />
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                            FontMapper Settings
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Grant access to your local fonts so FontMapper can
                            swap them on any site.
                        </p>
                    </div>
                </header>

                <FontAccessCard
                    errorMessage={errorMessage}
                    familyCount={familyCount}
                    fontCount={fontCount}
                    onGrant={() => void handleGrant()}
                    status={status}
                />

                <BackupCard
                    backupMessage={backupMessage}
                    importInputRef={importInputRef}
                    onExport={handleExport}
                    onImportFile={handleImportFile}
                    onReset={handleReset}
                />

                <footer className="text-center text-[11px] text-muted-foreground">
                    Your font list is stored only in this browser via{' '}
                    <code className="font-mono">chrome.storage.local</code>.
                </footer>
            </div>
        </div>
    )
}
