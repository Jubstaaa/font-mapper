import type { FontMapStore } from './chrome-storage.types'

import { normalizeStore, STORAGE_KEY, writeHosts } from './chrome-storage'

export async function migrateMappingsToSync(): Promise<void> {
    const [sync, local] = await Promise.all([
        readLegacy('sync'),
        readLegacy('local'),
    ])
    if (!Object.keys(sync).length && !Object.keys(local).length) {
        await removeLegacy()
        return
    }
    const merged: FontMapStore = normalizeStore({ ...sync, ...local })
    try {
        // writeHosts keeps sites that do not fit in sync on this device, so a
        // large store migrates instead of failing again on every start.
        await writeHosts(merged)
        await removeLegacy()
    } catch (err) {
        console.warn(
            'FontMapper: migration to per-site storage failed, keeping the old copy',
            err
        )
    }
}

async function readLegacy(
    area: 'local' | 'sync'
): Promise<Record<string, unknown>> {
    const value = (await chrome.storage[area].get(STORAGE_KEY))[STORAGE_KEY]
    return value && typeof value === 'object'
        ? (value as Record<string, unknown>)
        : {}
}

async function removeLegacy(): Promise<void> {
    await Promise.all([
        chrome.storage.sync.remove(STORAGE_KEY),
        chrome.storage.local.remove(STORAGE_KEY),
    ])
}
