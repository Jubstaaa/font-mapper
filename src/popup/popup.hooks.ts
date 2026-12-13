import { useCallback, useMemo, useState } from 'react'

import type { FontMap } from '@/lib/chrome-storage.types'

import { logIgnored } from '@/lib/ignore-error'
import { requestSiteAccess } from '@/lib/site-access'

import { buildFontIndex, listSources } from './mapping-edits'
import { useHighlightPort } from './use-highlight-port'
import { useMappingEditor } from './use-mapping-editor'
import { usePopupSession } from './use-popup-session'

export function usePopupController() {
    const [mappings, setMappings] = useState<FontMap>({})
    const handleMappingsLoaded = useCallback((saved: FontMap) => {
        setMappings(saved)
    }, [])
    const { cacheStale, hostname, localFonts, status, tabId, usedFonts } =
        usePopupSession(handleMappingsLoaded)

    const { familyOptions, localFontIndex } = useMemo(
        () => buildFontIndex(localFonts),
        [localFonts]
    )
    const usedFontsSet = useMemo(() => new Set(usedFonts), [usedFonts])
    const allSources = useMemo(
        () => listSources(usedFonts, mappings),
        [usedFonts, mappings]
    )

    const editor = useMappingEditor({
        hostname,
        localFontIndex,
        mappings,
        setMappings,
        tabId,
    })
    const handleHover = useHighlightPort(tabId)

    const handleReload = useCallback(() => {
        if (tabId != null) {
            void chrome.tabs.reload(tabId)
        }

        window.close()
    }, [tabId])

    const handleAllowSite = useCallback(() => {
        requestSiteAccess(hostname)
            .then(granted => {
                if (granted) {
                    handleReload()
                }
            })
            .catch(logIgnored('site access request'))
    }, [handleReload, hostname])

    const handleOpenOptions = useCallback(() => {
        void chrome.runtime.openOptionsPage()
        window.close()
    }, [])

    const handleRefreshFonts = useCallback(() => {
        void chrome.tabs.create({
            url: chrome.runtime.getURL('options.html?refresh=1'),
        })
        window.close()
    }, [])

    return {
        ...editor,
        allSources,
        cacheStale,
        familyOptions,
        handleAllowSite,
        handleHover,
        handleOpenOptions,
        handleRefreshFonts,
        handleReload,
        hostname,
        localFontIndex,
        localFonts,
        mappedCount: Object.keys(mappings).length,
        mappings,
        status,
        totalCount: usedFonts.length,
        usedFonts,
        usedFontsSet,
    }
}
