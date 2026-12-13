export const SYNC_SITE_ACCESS = 'font-mapper:sync-site-access'

export function hasSiteAccess(hostname: string): Promise<boolean> {
    return chrome.permissions.contains({ origins: [sitePattern(hostname)] })
}

export async function requestSiteAccess(hostname: string): Promise<boolean> {
    const granted = await chrome.permissions.request({
        origins: [sitePattern(hostname)],
    })

    if (granted) {
        await chrome.runtime.sendMessage(SYNC_SITE_ACCESS)
    }

    return granted
}

export function sitePattern(hostname: string): string {
    return `*://${hostname}/*`
}
