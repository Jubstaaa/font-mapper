import type { FontMapStore } from './chrome-storage.types'

import { hostKey, normalizeStore, STORAGE_KEY } from './chrome-storage'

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
    const items = Object.fromEntries(
        Object.entries(merged).map(([host, map]) => [hostKey(host), map])
    )
    try {
        await chrome.storage.sync.set(items)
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
