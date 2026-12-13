import { afterEach, describe, expect, it, vi } from 'vitest'

import { requestSiteAccess, sitePattern, SYNC_SITE_ACCESS } from './site-access'

function stubChrome(granted: boolean) {
    const request = vi.fn(() => Promise.resolve(granted))
    const sendMessage = vi.fn(() => Promise.resolve())

    vi.stubGlobal('chrome', {
        ...chrome,
        permissions: { request },
        runtime: { sendMessage },
    })

    return { request, sendMessage }
}

afterEach(() => {
    vi.unstubAllGlobals()
})

describe('sitePattern', () => {
    it('matches the host over http and https only', () => {
        expect(sitePattern('example.com')).toBe('*://example.com/*')
    })
})

describe('requestSiteAccess', () => {
    it('asks for the one site and re-registers the content script once granted', async () => {
        const { request, sendMessage } = stubChrome(true)

        await expect(requestSiteAccess('example.com')).resolves.toBe(true)
        expect(request).toHaveBeenCalledWith({ origins: ['*://example.com/*'] })
        expect(sendMessage).toHaveBeenCalledWith(SYNC_SITE_ACCESS)
    })

    it('changes nothing when the user declines', async () => {
        const { sendMessage } = stubChrome(false)

        await expect(requestSiteAccess('example.com')).resolves.toBe(false)
        expect(sendMessage).not.toHaveBeenCalled()
    })
})
