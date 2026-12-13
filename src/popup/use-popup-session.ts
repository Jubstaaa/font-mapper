import { useEffect, useState } from 'react'

import type { LocalFont } from '@/lib/chrome-storage.types'
import type { FontMap } from '@/lib/chrome-storage.types'

import { type GetUsedFontsResponse, sendToTab } from '@/lib/chrome-messaging'
import {
    FONT_CACHE_VERSION,
    loadCachedLocalFonts,
    loadCachedLocalFontsVersion,
    loadMappingsForHost,
} from '@/lib/chrome-storage'
import { httpHostname } from '@/lib/page-host'
import { hasSiteAccess } from '@/lib/site-access'

export type PopupStatus =
    | 'loading'
    | 'no-script'
    | 'permission-required'
    | 'ready'
    | 'restricted'
    | 'site-access'

export function usePopupSession(onMappingsLoaded: (saved: FontMap) => void) {
    const [status, setStatus] = useState<PopupStatus>('loading')
    const [tabId, setTabId] = useState<null | number>(null)
    const [hostname, setHostname] = useState('')
    const [usedFonts, setUsedFonts] = useState<string[]>([])
    const [localFonts, setLocalFonts] = useState<LocalFont[]>([])
    const [cacheStale, setCacheStale] = useState(false)

    useEffect(() => {
        const controller = new AbortController()
        const aborted = () => controller.signal.aborted

        void (async () => {
            const [tab] = await chrome.tabs.query({
                active: true,
                currentWindow: true,
            })

            const tabHost = httpHostname(tab?.url)

            if (!tab?.id || !tabHost) {
                if (!aborted()) {
                    setStatus('restricted')
                }

                return
            }

            if (!(await hasSiteAccess(tabHost))) {
                if (!aborted()) {
                    setTabId(tab.id)
                    setHostname(tabHost)
                    setStatus('site-access')
                }

                return
            }

            const fonts = await loadCachedLocalFonts()

            if (aborted()) {
                return
            }

            if (!fonts.length) {
                setStatus('permission-required')

                return
            }

            const cachedVersion = await loadCachedLocalFontsVersion()

            if (aborted()) {
                return
            }

            setCacheStale(cachedVersion < FONT_CACHE_VERSION)

            const response = await sendToTab<GetUsedFontsResponse>(tab.id, {
                type: 'GET_USED_FONTS',
            })

            if (aborted()) {
                return
            }

            const host = response?.hostname || tabHost
            const saved = await loadMappingsForHost(host)

            if (aborted()) {
                return
            }

            setTabId(tab.id)
            setHostname(host)
            setLocalFonts(fonts)
            onMappingsLoaded(saved)

            if (!response) {
                setStatus('no-script')

                return
            }

            setUsedFonts(response.fonts)
            setStatus('ready')
        })()

        return () => {
            controller.abort()
        }
    }, [onMappingsLoaded])

    return { cacheStale, hostname, localFonts, status, tabId, usedFonts }
}
