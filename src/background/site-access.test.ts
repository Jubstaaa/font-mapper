import { afterEach, describe, expect, it, vi } from 'vitest'

import { syncContentScripts } from './site-access'

vi.mock('@/content/content.ts?script&iife', () => ({
    default: 'assets/content.js',
}))

function stubChrome(origins: string[]) {
    const scripting = {
        registerContentScripts: vi.fn(() => Promise.resolve()),
        unregisterContentScripts: vi.fn(() => Promise.resolve()),
    }

    vi.stubGlobal('chrome', {
        ...chrome,
        permissions: { getAll: () => Promise.resolve({ origins }) },
        scripting,
    })

    return scripting
}

afterEach(() => {
    vi.unstubAllGlobals()
})

describe('syncContentScripts', () => {
    it('runs the content script only on the sites the user allowed', async () => {
        const scripting = stubChrome(['*://a.com/*', '*://b.org/*'])

        await syncContentScripts()

        expect(scripting.unregisterContentScripts).toHaveBeenCalledOnce()
        expect(scripting.registerContentScripts).toHaveBeenCalledWith([
            {
                allFrames: false,
                id: 'font-mapper',
                js: ['assets/content.js'],
                matches: ['*://a.com/*', '*://b.org/*'],
                runAt: 'document_start',
            },
        ])
    })

    it('registers nothing once every site is revoked', async () => {
        const scripting = stubChrome([])

        await syncContentScripts()

        expect(scripting.unregisterContentScripts).toHaveBeenCalledOnce()
        expect(scripting.registerContentScripts).not.toHaveBeenCalled()
    })
})
