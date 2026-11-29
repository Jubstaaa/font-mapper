import { logIgnored } from '@/lib/ignore-error'

import type {
    CachedLocalFont,
    ExportPayload,
    FontMap,
    FontMapStore,
} from './chrome-storage.types'

import { normalizeMappings } from './mapping-schema'

export const STORAGE_KEY = 'fontMapperMappings'
export const FONT_CACHE_KEY = 'fontMapperLocalFonts'
const FONT_CACHE_VERSION_KEY = 'fontMapperLocalFontsVersion'
export const FONT_CACHE_VERSION = 2

export async function clearAllSettings(): Promise<void> {
    await Promise.allSettled([
        chrome.storage.sync.remove(STORAGE_KEY),
        chrome.storage.local.remove(STORAGE_KEY),
    ])
}

export async function exportAllSettings(): Promise<ExportPayload> {
    const mappings = await loadAllMappings()
    return {
        exportedAt: new Date().toISOString(),
        mappings,
        version: 1,
    }
}

export async function importAllSettings(
    json: string,
    mode: 'merge' | 'replace' = 'replace'
): Promise<{ hostCount: number; mappingCount: number }> {
    const parsed: unknown = JSON.parse(json)
    if (!parsed || typeof parsed !== 'object') {
        throw new Error('Invalid JSON: expected an object')
    }
    const root = parsed as Record<string, unknown>
    const raw = 'mappings' in root ? root.mappings : root
    const normalized = normalizeStore(raw)
    if (!Object.keys(normalized).length) {
        throw new Error('No valid mappings found in the file')
    }

    let next: FontMapStore
    if (mode === 'merge') {
        const existing = await loadAllMappings()
        next = { ...existing }
        for (const [host, mappings] of Object.entries(normalized)) {
            next[host] = { ...next[host], ...mappings }
        }
    } else {
        next = normalized
    }

    await writeRawMappings(next)

    const hostCount = Object.keys(next).length
    const mappingCount = Object.values(next).reduce(
        (sum, m) => sum + Object.keys(m).length,
        0
    )
    return { hostCount, mappingCount }
}

export async function loadAllMappings(): Promise<FontMapStore> {
    return normalizeStore(await readRawMappings())
}

export async function loadCachedLocalFonts(): Promise<CachedLocalFont[]> {
    const result = await chrome.storage.local.get(FONT_CACHE_KEY)
    const raw = result[FONT_CACHE_KEY]
    return Array.isArray(raw) ? (raw as CachedLocalFont[]) : []
}

export async function loadCachedLocalFontsVersion(): Promise<number> {
    const result = await chrome.storage.local.get(FONT_CACHE_VERSION_KEY)
    const v = result[FONT_CACHE_VERSION_KEY]
    return typeof v === 'number' ? v : 0
}

export async function loadMappingsForHost(hostname: string): Promise<FontMap> {
    const all = await loadAllMappings()
    return all[hostname] ?? {}
}

export function normalizeStore(raw: unknown): FontMapStore {
    if (!raw || typeof raw !== 'object') return {}
    const out: FontMapStore = {}
    for (const [host, value] of Object.entries(
        raw as Record<string, unknown>
    )) {
        out[host] = normalizeMappings(value)
    }
    return out
}

export function onMappingsChanged(
    callback: (store: FontMapStore) => void
): () => void {
    let pending = false
    const listener = (
        changes: Record<string, chrome.storage.StorageChange>,
        area: chrome.storage.AreaName
    ) => {
        if ((area !== 'sync' && area !== 'local') || !changes[STORAGE_KEY])
            return
        if (pending) return
        pending = true
        queueMicrotask(() => {
            pending = false
            loadAllMappings()
                .then(callback)
                .catch(logIgnored('mapping reload after a storage change'))
        })
    }
    chrome.storage.onChanged.addListener(listener)
    return () => {
        chrome.storage.onChanged.removeListener(listener)
    }
}

export async function saveCachedLocalFonts(
    fonts: CachedLocalFont[]
): Promise<void> {
    await chrome.storage.local.set({
        [FONT_CACHE_KEY]: fonts,
        [FONT_CACHE_VERSION_KEY]: FONT_CACHE_VERSION,
    })
}

export async function saveMappingsForHost(
    hostname: string,
    mappings: FontMap
): Promise<void> {
    const all = await loadAllMappings()
    const next =
        Object.keys(mappings).length === 0
            ? Object.fromEntries(
                  Object.entries(all).filter(([key]) => key !== hostname)
              )
            : { ...all, [hostname]: mappings }
    await writeRawMappings(next)
}

async function readRawMappings(): Promise<unknown> {
    const local = await chrome.storage.local.get(STORAGE_KEY)
    if (local[STORAGE_KEY] !== undefined) return local[STORAGE_KEY]
    const sync = await chrome.storage.sync.get(STORAGE_KEY)
    return sync[STORAGE_KEY]
}

async function writeRawMappings(store: FontMapStore): Promise<void> {
    try {
        await chrome.storage.sync.set({ [STORAGE_KEY]: store })
        await chrome.storage.local
            .remove(STORAGE_KEY)
            .catch(logIgnored('local copy removal'))
    } catch (err) {
        console.warn(
            'FontMapper: sync write failed, falling back to local',
            err
        )
        await chrome.storage.local.set({ [STORAGE_KEY]: store })
    }
}
