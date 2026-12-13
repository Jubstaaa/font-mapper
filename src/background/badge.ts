import type { FontMap, LocalFont } from '@/lib/chrome-storage.types'

import { isMappingInstalledLocally } from '@/lib/chrome-fonts'
import {
    FONT_CACHE_KEY,
    hostFromKey,
    loadCachedLocalFonts,
    loadMappingsForHost,
} from '@/lib/chrome-storage'
import { logIgnored } from '@/lib/ignore-error'
import { httpHostname } from '@/lib/page-host'

const BADGE_COLOR = '#242424'

let localFonts: Promise<LocalFont[]> | undefined

export async function refreshAllBadges(
    hosts?: ReadonlySet<string>
): Promise<void> {
    const tabs = await chrome.tabs.query({})
    const targets = tabs.flatMap(tab => {
        const hostname = httpHostname(tab.url)

        if (tab.id == null || (hosts && !hosts.has(hostname ?? ''))) {
            return []
        }

        return [{ hostname, tabId: tab.id }]
    })
    const texts = new Map<null | string, Promise<string>>()

    await Promise.all(
        targets.map(async ({ hostname, tabId }) => {
            let text = texts.get(hostname)

            if (!text) {
                text = badgeTextForHost(hostname)
                texts.set(hostname, text)
            }

            await setBadge(tabId, await text).catch(() => {})
        })
    )
}

export function registerBadgeListeners(): void {
    chrome.tabs.onActivated.addListener(({ tabId }) => {
        chrome.tabs
            .get(tabId)
            .then(async tab => setBadge(tabId, await badgeTextFor(tab.url)))
            .catch(logIgnored('badge refresh for the activated tab'))
    })

    chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
        if (
            changeInfo.url ||
            changeInfo.status === 'loading' ||
            changeInfo.status === 'complete'
        ) {
            void badgeTextFor(tab.url)
                .then(text => setBadge(tabId, text))
                .catch(logIgnored('badge refresh for the updated tab'))
        }
    })

    chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== 'sync' && area !== 'local') {
            return
        }

        if (FONT_CACHE_KEY in changes) {
            localFonts = undefined
            void refreshAllBadges()

            return
        }

        const hosts = new Set(
            Object.keys(changes).flatMap(key => {
                const host = hostFromKey(key)

                return host === null ? [] : [host]
            })
        )

        if (hosts.size) {
            void refreshAllBadges(hosts)
        }
    })
}

function badgeTextFor(url: string | undefined): Promise<string> {
    return badgeTextForHost(httpHostname(url))
}

async function badgeTextForHost(hostname: null | string): Promise<string> {
    if (!hostname) {
        return ''
    }

    const [mappings, fonts] = await Promise.all([
        loadMappingsForHost(hostname),
        cachedLocalFonts(),
    ])

    return installedCount(mappings, fonts)
}

function cachedLocalFonts(): Promise<LocalFont[]> {
    localFonts ??= loadCachedLocalFonts().catch((error: unknown) => {
        localFonts = undefined
        throw error
    })

    return localFonts
}

function installedCount(mappings: FontMap, fonts: LocalFont[]): string {
    const count = Object.values(mappings).filter(m =>
        isMappingInstalledLocally(m, fonts)
    ).length

    return count > 0 ? String(count) : ''
}

async function setBadge(tabId: number, text: string): Promise<void> {
    if (text) {
        await chrome.action.setBadgeBackgroundColor({
            color: BADGE_COLOR,
            tabId,
        })
    }

    await chrome.action.setBadgeText({ tabId, text })
}
