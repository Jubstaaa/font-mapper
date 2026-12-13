import { MappingList } from './mapping-list'
import { PopupFooter } from './popup-footer'
import { PopupHeader } from './popup-header'
import { PopupStatusPanel } from './popup-status'
import { usePopupController } from './popup.hooks'
import { StaleFontsBanner } from './stale-fonts-banner'

export function Popup() {
    const controller = usePopupController()
    const {
        allSources,
        cacheStale,
        familyOptions,
        handleAllowSite,
        handleOpenOptions,
        handleRefreshFonts,
        handleReload,
        handleReset,
        hostname,
        localFonts,
        mappedCount,
        status,
        totalCount,
    } = controller
    const hasSources = status === 'ready' && allSources.length > 0

    return (
        <div className="flex flex-col">
            <PopupHeader
                hostname={hostname}
                mappedCount={mappedCount}
                showCount={hasSources}
                sourceCount={allSources.length}
            />

            <main className="min-h-[200px]">
                <PopupStatusPanel
                    hostname={hostname}
                    sourceCount={allSources.length}
                    status={status}
                    onAllowSite={handleAllowSite}
                    onOpenOptions={handleOpenOptions}
                    onReload={handleReload}
                />
                {status === 'ready' && cacheStale && (
                    <StaleFontsBanner onRefresh={handleRefreshFonts} />
                )}
                {hasSources && <MappingList {...controller} />}
            </main>

            {hasSources && (
                <PopupFooter
                    familyCount={familyOptions.length}
                    mappedCount={mappedCount}
                    styleCount={localFonts.length}
                    totalCount={totalCount}
                    onRefreshFonts={handleRefreshFonts}
                    onReset={handleReset}
                />
            )}
        </div>
    )
}
