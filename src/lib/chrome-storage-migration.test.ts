import { describe, expect, it, vi } from 'vitest'

import { hostKey, loadAllMappings, STORAGE_KEY } from './chrome-storage'
import { migrateMappingsToSync } from './chrome-storage-migration'

async function readLegacy(area: 'local' | 'sync'): Promise<unknown> {
    return (await chrome.storage[area].get(STORAGE_KEY))[STORAGE_KEY]
}

describe('migrateMappingsToSync', () => {
    it('splits the legacy single-key store into per-host sync keys', async () => {
        await chrome.storage.sync.set({
            [STORAGE_KEY]: { 'a.com': { x: 'X' }, 'b.com': { y: 'Y' } },
        })

        await migrateMappingsToSync()

        expect(await chrome.storage.sync.get(hostKey('a.com'))).toEqual({
            [hostKey('a.com')]: { x: { name: 'X' } },
        })
        expect(await loadAllMappings()).toEqual({
            'a.com': { x: { name: 'X' } },
            'b.com': { y: { name: 'Y' } },
        })
        expect(await readLegacy('sync')).toBeUndefined()
    })

    it('lets the legacy local copy win per host and clears it', async () => {
        await chrome.storage.sync.set({
            [STORAGE_KEY]: { 'a.com': { x: 'Old' }, 'b.com': { y: 'Y' } },
        })
        await chrome.storage.local.set({
            [STORAGE_KEY]: { 'a.com': { x: 'New' } },
        })

        await migrateMappingsToSync()

        expect(await loadAllMappings()).toEqual({
            'a.com': { x: { name: 'New' } },
            'b.com': { y: { name: 'Y' } },
        })
        expect(await readLegacy('local')).toBeUndefined()
    })

    it('keeps sites on this device when sync is full, so the mappings survive', async () => {
        vi.spyOn(console, 'warn').mockImplementation(() => {})
        vi.spyOn(chrome.storage.sync, 'set').mockRejectedValueOnce(
            new Error('QUOTA_BYTES')
        )
        await chrome.storage.local.set({
            [STORAGE_KEY]: { 'a.com': { x: 'X' } },
        })

        await migrateMappingsToSync()

        expect(await loadAllMappings()).toEqual({
            'a.com': { x: { name: 'X' } },
        })
        expect(await readLegacy('local')).toBeUndefined()
        vi.restoreAllMocks()
    })

    it('keeps the legacy copy when neither storage area accepts the write', async () => {
        vi.spyOn(console, 'warn').mockImplementation(() => {})
        vi.spyOn(chrome.storage.sync, 'set').mockRejectedValueOnce(
            new Error('QUOTA_BYTES')
        )
        await chrome.storage.local.set({
            [STORAGE_KEY]: { 'a.com': { x: 'X' } },
        })
        vi.spyOn(chrome.storage.local, 'set').mockRejectedValueOnce(
            new Error('QUOTA_BYTES')
        )

        await migrateMappingsToSync()

        expect(await readLegacy('local')).toEqual({ 'a.com': { x: 'X' } })
        vi.restoreAllMocks()
    })

    it('leaves per-host data alone when there is no legacy copy', async () => {
        await chrome.storage.sync.set({ [hostKey('a.com')]: { x: 'X' } })

        await migrateMappingsToSync()

        expect(await loadAllMappings()).toEqual({
            'a.com': { x: { name: 'X' } },
        })
    })
})
