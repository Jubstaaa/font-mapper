import type { FontMapStore } from './chrome-storage.types'

import { normalizeStore, STORAGE_KEY } from './chrome-storage'

export async function migrateMappingsToSync(): Promise<void> {
    const local = (await chrome.storage.local.get(STORAGE_KEY))[STORAGE_KEY]
    if (!local || typeof local !== 'object') return
    const sync = (await chrome.storage.sync.get(STORAGE_KEY))[STORAGE_KEY]
    const merged: FontMapStore = normalizeStore({
        ...(sync as Record<string, unknown> | undefined),
        ...(local as Record<string, unknown>),
    })
    try {
        await chrome.storage.sync.set({ [STORAGE_KEY]: merged })
        await chrome.storage.local.remove(STORAGE_KEY)
    } catch (err) {
        console.warn(
            'FontMapper: sync migration failed, keeping local copy',
            err
        )
    }
}
