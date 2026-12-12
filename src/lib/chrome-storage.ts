import { logIgnored } from '@/lib/ignore-error'

import type {
    ExportPayload,
    FontMap,
    FontMapStore,
    LocalFont,
} from './chrome-storage.types'

import { cachedLocalFontsSchema, normalizeMappings } from './mapping-schema'

export const STORAGE_KEY = 'fontMapperMappings'
const HOST_KEY_PREFIX = 'fontMapperHost:'
const MAX_HOST_LENGTH = 253
export const FONT_CACHE_KEY = 'fontMapperLocalFonts'
const FONT_CACHE_VERSION_KEY = 'fontMapperLocalFontsVersion'
export const FONT_CACHE_VERSION = 2

export async function clearAllSettings(): Promise<void> {
    const keys = [STORAGE_KEY, ...(await listHostKeys())]
    await Promise.all([
        chrome.storage.sync.remove(keys),
        chrome.storage.local.remove(keys),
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

export function hostKey(hostname: string): string {
    return `${HOST_KEY_PREFIX}${hostname}`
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

    await replaceAllMappings(next)

    const hostCount = Object.keys(next).length
    const mappingCount = Object.values(next).reduce(
        (sum, m) => sum + Object.keys(m).length,
        0
    )
    return { hostCount, mappingCount }
}

export function isMappingsKey(key: string): boolean {
    return key.startsWith(HOST_KEY_PREFIX)
}

export async function loadAllMappings(): Promise<FontMapStore> {
    const [sync, local] = await Promise.all([
        chrome.storage.sync.get(null),
        chrome.storage.local.get(null),
    ])
    const raw: Record<string, unknown> = {}
    for (const area of [sync, local]) {
        for (const [key, value] of Object.entries(area)) {
            const host = hostFromKey(key)
            if (host !== null) raw[host] = value
        }
    }
    return normalizeStore(raw)
}

export async function loadCachedLocalFonts(): Promise<LocalFont[]> {
    const result = await chrome.storage.local.get(FONT_CACHE_KEY)
    return parseCachedLocalFonts(result[FONT_CACHE_KEY])
}

export async function loadCachedLocalFontsVersion(): Promise<number> {
    const result = await chrome.storage.local.get(FONT_CACHE_VERSION_KEY)
    const v = result[FONT_CACHE_VERSION_KEY]
    return typeof v === 'number' ? v : 0
}

export async function loadMappingsForHost(hostname: string): Promise<FontMap> {
    const key = hostKey(hostname)
    const [local, sync] = await Promise.all([
        chrome.storage.local.get(key),
        chrome.storage.sync.get(key),
    ])
    return normalizeMappings(local[key] ?? sync[key])
}

export function normalizeStore(raw: unknown): FontMapStore {
    if (!raw || typeof raw !== 'object') return {}
    const out: FontMapStore = {}
    for (const [host, value] of Object.entries(
        raw as Record<string, unknown>
    )) {
        if (host === '__proto__' || host.length > MAX_HOST_LENGTH) continue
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
        if (
            (area !== 'sync' && area !== 'local') ||
            !Object.keys(changes).some(isMappingsKey)
        )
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

export function parseCachedLocalFonts(raw: unknown): LocalFont[] {
    const parsed = cachedLocalFontsSchema.safeParse(raw)
    return parsed.success ? parsed.data : []
}

export async function saveCachedLocalFonts(fonts: LocalFont[]): Promise<void> {
    await chrome.storage.local.set({
        [FONT_CACHE_KEY]: fonts,
        [FONT_CACHE_VERSION_KEY]: FONT_CACHE_VERSION,
    })
}

export async function saveMappingsForHost(
    hostname: string,
    mappings: FontMap
): Promise<void> {
    if (Object.keys(mappings).length === 0) {
        const key = hostKey(hostname)
        await Promise.all([
            chrome.storage.sync.remove(key),
            chrome.storage.local.remove(key),
        ])
        return
    }
    await writeHosts({ [hostname]: mappings })
}

export async function writeHosts(store: FontMapStore): Promise<void> {
    const items = Object.fromEntries(
        Object.entries(store).map(([host, map]) => [hostKey(host), map])
    )
    try {
        await chrome.storage.sync.set(items)
        await chrome.storage.local
            .remove(Object.keys(items))
            .catch(logIgnored('local copy removal'))
    } catch (err) {
        console.warn(
            'FontMapper: sync write failed (per-item limit is 8 KB), keeping these sites on this device only',
            err
        )
        await chrome.storage.local.set(items)
    }
}

function hostFromKey(key: string): null | string {
    return key.startsWith(HOST_KEY_PREFIX)
        ? key.slice(HOST_KEY_PREFIX.length)
        : null
}

async function listHostKeys(): Promise<string[]> {
    const [sync, local] = await Promise.all([
        chrome.storage.sync.get(null),
        chrome.storage.local.get(null),
    ])
    return [
        ...new Set(
            [...Object.keys(sync), ...Object.keys(local)].filter(isMappingsKey)
        ),
    ]
}

async function replaceAllMappings(store: FontMapStore): Promise<void> {
    const wanted = new Set(Object.keys(store).map(hostKey))
    const stale = (await listHostKeys()).filter(key => !wanted.has(key))
    await writeHosts(store)
    if (stale.length) {
        await Promise.all([
            chrome.storage.sync.remove(stale),
            chrome.storage.local.remove(stale),
        ])
    }
}
