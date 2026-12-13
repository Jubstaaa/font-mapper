import { describe, expect, it, vi } from 'vitest'

import {
    clearAllSettings,
    hostKey,
    importAllSettings,
    loadAllMappings,
    loadMappingsForHost,
    normalizeStore,
    onHostMappingsChanged,
    parseCachedLocalFonts,
    saveMappingsForHost,
    STORAGE_KEY,
    syncLocalCopies,
} from './chrome-storage'

async function readArea(
    area: 'local' | 'sync',
    host: string
): Promise<unknown> {
    const result = await chrome.storage[area].get(hostKey(host))

    return result[hostKey(host)]
}

describe('normalizeStore', () => {
    it('keeps the current mapping format and drops unset optional fields', () => {
        const store = normalizeStore({
            'example.com': {
                arial: { name: 'Roboto' },
                helvetica: {
                    bold: true,
                    color: '#ff0000',
                    id: 'Inter-Regular',
                    italic: true,
                    letterSpacing: 0.05,
                    lineHeight: 1.5,
                    name: 'Inter',
                    scale: 1.1,
                    wordSpacing: 0.1,
                },
            },
        })

        expect(store).toEqual({
            'example.com': {
                arial: { name: 'Roboto' },
                helvetica: {
                    bold: true,
                    color: '#ff0000',
                    id: 'Inter-Regular',
                    italic: true,
                    letterSpacing: 0.05,
                    lineHeight: 1.5,
                    name: 'Inter',
                    scale: 1.1,
                    wordSpacing: 0.1,
                },
            },
        })
    })

    it('upgrades legacy string and { font } mappings', () => {
        expect(
            normalizeStore({
                'example.com': {
                    arial: { font: 'Roboto' },
                    helvetica: 'Inter',
                },
            })
        ).toEqual({
            'example.com': {
                arial: { name: 'Roboto' },
                helvetica: { name: 'Inter' },
            },
        })
    })

    it('drops invalid or default-valued optional fields', () => {
        const { host } = normalizeStore({
            host: {
                a: { bold: 'true', id: '', italic: 1, name: 'A', scale: 1 },
                b: { name: 'B', scale: 0 },
                c: { name: 'C', scale: -2 },
                d: { name: 'D', scale: Number.NaN },
                e: {
                    letterSpacing: 1.5,
                    lineHeight: 0.4,
                    name: 'E',
                    wordSpacing: -1,
                },
                f: { lineHeight: Number.POSITIVE_INFINITY, name: 'F' },
                g: { color: 'red', name: 'G' },
                h: { color: '#12345', name: 'H' },
            },
        })

        for (const mapping of Object.values(host ?? {})) {
            expect(
                Object.entries(mapping).filter(([, v]) => v !== undefined)
            ).toEqual([['name', mapping.name]])
        }
    })

    it('accepts boundary values for ranged fields and 3/6/8-digit hex colors', () => {
        const { host } = normalizeStore({
            host: {
                a: {
                    color: '#abc',
                    letterSpacing: -0.5,
                    lineHeight: 0.5,
                    name: 'A',
                    wordSpacing: 2,
                },
                b: {
                    color: '#AABBCCDD',
                    letterSpacing: 1,
                    lineHeight: 5,
                    name: 'B',
                    wordSpacing: -0.5,
                },
            },
        })

        expect(host?.a).toMatchObject({
            color: '#abc',
            letterSpacing: -0.5,
            lineHeight: 0.5,
            wordSpacing: 2,
        })
        expect(host?.b).toMatchObject({
            color: '#AABBCCDD',
            letterSpacing: 1,
            lineHeight: 5,
            wordSpacing: -0.5,
        })
    })

    it('skips junk mapping entries', () => {
        expect(
            normalizeStore({
                host: {
                    badFont: { font: null },
                    badName: { name: 7 },
                    empty: '',
                    noName: { scale: 2 },
                    nullish: null,
                    num: 42,
                    ok: 'Inter',
                },
            })
        ).toEqual({ host: { ok: { name: 'Inter' } } })
    })

    it('returns an empty store for non-object input', () => {
        expect(normalizeStore(undefined)).toEqual({})
        expect(normalizeStore(null)).toEqual({})
        expect(normalizeStore('nope')).toEqual({})
        expect(normalizeStore(42)).toEqual({})
    })

    it('keeps a host with junk mappings as an empty map', () => {
        expect(normalizeStore({ host: 'junk', other: null })).toEqual({
            host: {},
            other: {},
        })
    })
})

describe('mapping storage', () => {
    it('round-trips mappings for a host under its own sync key', async () => {
        await saveMappingsForHost('example.com', {
            helvetica: { color: '#123456', name: 'Inter', scale: 1.2 },
        })

        expect(await loadMappingsForHost('example.com')).toEqual({
            helvetica: { color: '#123456', name: 'Inter', scale: 1.2 },
        })
        expect(await loadMappingsForHost('other.com')).toEqual({})
        expect(await readArea('sync', 'example.com')).toEqual({
            helvetica: { color: '#123456', name: 'Inter', scale: 1.2 },
        })
    })

    it('removes a host when saving an empty map', async () => {
        await saveMappingsForHost('a.com', { x: { name: 'X' } })
        await saveMappingsForHost('b.com', { y: { name: 'Y' } })
        await saveMappingsForHost('a.com', {})

        expect(await loadAllMappings()).toEqual({
            'b.com': { y: { name: 'Y' } },
        })
        expect(await readArea('sync', 'a.com')).toBeUndefined()
    })

    it('does not lose a concurrent save for another host', async () => {
        await Promise.all([
            saveMappingsForHost('a.com', { x: { name: 'X' } }),
            saveMappingsForHost('b.com', { y: { name: 'Y' } }),
        ])

        expect(await loadAllMappings()).toEqual({
            'a.com': { x: { name: 'X' } },
            'b.com': { y: { name: 'Y' } },
        })
    })

    it('normalizes legacy shapes stored under a host key', async () => {
        await chrome.storage.sync.set({
            [hostKey('example.com')]: { helvetica: 'Inter' },
        })

        expect(await loadAllMappings()).toEqual({
            'example.com': { helvetica: { name: 'Inter' } },
        })
    })

    it('reads the local copy over sync for the same host', async () => {
        await chrome.storage.sync.set({ [hostKey('a.com')]: { a: 'A' } })
        await chrome.storage.local.set({ [hostKey('a.com')]: { b: 'B' } })

        expect(await loadMappingsForHost('a.com')).toEqual({
            b: { name: 'B' },
        })
        expect(await loadAllMappings()).toEqual({
            'a.com': { b: { name: 'B' } },
        })
    })

    it('clears the local copy once a sync write succeeds', async () => {
        await chrome.storage.local.set({ [hostKey('a.com')]: { a: 'A' } })

        await saveMappingsForHost('a.com', { b: { name: 'B' } })

        expect(await readArea('local', 'a.com')).toBeUndefined()
        expect(await readArea('sync', 'a.com')).toEqual({ b: { name: 'B' } })
    })

    it('keeps only the oversized host on this device when its sync write fails', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

        await saveMappingsForHost('small.com', { a: { name: 'A' } })
        vi.spyOn(chrome.storage.sync, 'set').mockRejectedValueOnce(
            new Error('QUOTA_BYTES_PER_ITEM')
        )

        await saveMappingsForHost('big.com', { a: { name: 'Big' } })

        expect(warn).toHaveBeenCalledOnce()
        expect(await readArea('sync', 'big.com')).toBeUndefined()
        expect(await readArea('local', 'big.com')).toEqual({
            a: { name: 'Big' },
        })
        expect(await readArea('sync', 'small.com')).toEqual({
            a: { name: 'A' },
        })
        expect(await loadAllMappings()).toEqual({
            'big.com': { a: { name: 'Big' } },
            'small.com': { a: { name: 'A' } },
        })
        vi.restoreAllMocks()
    })

    it('keeps the other hosts of a batch in sync when one host does not fit', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

        vi.spyOn(chrome.storage.sync, 'set')
            .mockRejectedValueOnce(new Error('QUOTA_BYTES_PER_ITEM'))
            .mockRejectedValueOnce(new Error('QUOTA_BYTES_PER_ITEM'))

        await importAllSettings('{"big.com":{"a":"Big"},"small.com":{"a":"A"}}')

        expect(warn).toHaveBeenCalledOnce()
        expect(await readArea('sync', 'small.com')).toEqual({
            a: { name: 'A' },
        })
        expect(await readArea('local', 'big.com')).toEqual({
            a: { name: 'Big' },
        })
        vi.restoreAllMocks()
    })

    it('parks a rate-limited write locally and moves it to sync on retry', async () => {
        vi.useFakeTimers()
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        const set = vi
            .spyOn(chrome.storage.sync, 'set')
            .mockRejectedValueOnce(
                new Error(
                    'This request exceeds the MAX_WRITE_OPERATIONS_PER_MINUTE quota.'
                )
            )
            .mockRejectedValueOnce(new Error('QUOTA_BYTES_PER_ITEM'))

        await importAllSettings('{"a.com":{"a":"A"},"b.com":{"b":"B"}}')

        expect(set).toHaveBeenCalledOnce()
        expect(await readArea('sync', 'a.com')).toBeUndefined()
        expect(await readArea('local', 'a.com')).toEqual({ a: { name: 'A' } })

        set.mockRestore()
        await vi.advanceTimersByTimeAsync(60_000)

        expect(await readArea('sync', 'a.com')).toEqual({ a: { name: 'A' } })
        expect(await readArea('sync', 'b.com')).toEqual({ b: { name: 'B' } })
        expect(await readArea('local', 'a.com')).toBeUndefined()
        expect(warn).not.toHaveBeenCalled()
        vi.useRealTimers()
        vi.restoreAllMocks()
    })

    it('moves parked local copies to sync', async () => {
        await chrome.storage.local.set({ [hostKey('a.com')]: { a: 'A' } })

        await syncLocalCopies()

        expect(await readArea('sync', 'a.com')).toEqual({ a: { name: 'A' } })
        expect(await readArea('local', 'a.com')).toBeUndefined()
    })

    it('clears every host key and the legacy key', async () => {
        await saveMappingsForHost('a.com', { x: { name: 'X' } })
        await chrome.storage.local.set({ [STORAGE_KEY]: { 'b.com': {} } })

        await clearAllSettings()

        expect(await loadAllMappings()).toEqual({})
        expect(await chrome.storage.local.get(STORAGE_KEY)).toEqual({})
    })
})

describe('importAllSettings', () => {
    it('replaces existing settings with an export payload', async () => {
        await saveMappingsForHost('old.com', { a: { name: 'A' } })

        const result = await importAllSettings(
            JSON.stringify({
                mappings: { 'new.com': { b: { name: 'B' }, c: 'C' } },
                version: 1,
            })
        )

        expect(result).toEqual({ hostCount: 1, mappingCount: 2 })
        expect(await loadAllMappings()).toEqual({
            'new.com': { b: { name: 'B' }, c: { name: 'C' } },
        })
    })

    it('merges per host, with imported mappings winning', async () => {
        await saveMappingsForHost('a.com', {
            x: { name: 'Old' },
            y: { name: 'Y' },
        })

        const result = await importAllSettings(
            JSON.stringify({
                'a.com': { x: { name: 'New' } },
                'b.com': { z: { name: 'Z' } },
            }),
            'merge'
        )

        expect(result).toEqual({ hostCount: 2, mappingCount: 3 })
        expect(await loadAllMappings()).toEqual({
            'a.com': { x: { name: 'New' }, y: { name: 'Y' } },
            'b.com': { z: { name: 'Z' } },
        })
    })

    it('drops __proto__ and oversized host keys from an import', async () => {
        const json = `{"mappings":{"__proto__":{"x":"X"},"${'h'.repeat(300)}":{"x":"X"},"ok.com":{"x":"X"}}}`

        const result = await importAllSettings(json)

        expect(result.hostCount).toBe(1)
        expect(Object.keys(await loadAllMappings())).toEqual(['ok.com'])
    })

    it('removes hosts that are not in a replace import', async () => {
        await saveMappingsForHost('old.com', { a: { name: 'A' } })
        await importAllSettings('{"new.com":{"b":"B"}}')

        expect(Object.keys(await loadAllMappings())).toEqual(['new.com'])
    })

    it('rejects malformed input', async () => {
        await expect(importAllSettings('not json')).rejects.toThrow(SyntaxError)
        await expect(importAllSettings('null')).rejects.toThrow('Invalid JSON')
        await expect(importAllSettings('{}')).rejects.toThrow(
            'No valid mappings'
        )
    })
})

describe('onHostMappingsChanged', () => {
    it('reloads only its own host, once per tick', async () => {
        const callback = vi.fn()
        const unsubscribe = onHostMappingsChanged('a.com', callback)

        await Promise.all([
            chrome.storage.sync.set({ [hostKey('a.com')]: { x: 'X' } }),
            chrome.storage.local.set({ [hostKey('a.com')]: { y: 'Y' } }),
            chrome.storage.sync.set({ [hostKey('b.com')]: { z: 'Z' } }),
        ])

        await vi.waitFor(() => {
            expect(callback).toHaveBeenCalledOnce()
        })
        expect(callback).toHaveBeenCalledWith({ y: { name: 'Y' } })

        await chrome.storage.sync.set({ [hostKey('b.com')]: { w: 'W' } })
        await new Promise(resolve => setTimeout(resolve, 0))
        expect(callback).toHaveBeenCalledOnce()

        unsubscribe()
        await chrome.storage.sync.set({ [hostKey('a.com')]: {} })
        await new Promise(resolve => setTimeout(resolve, 0))
        expect(callback).toHaveBeenCalledOnce()
    })
})

describe('parseCachedLocalFonts', () => {
    const inter = {
        family: 'Inter',
        fullName: 'Inter Regular',
        postscriptName: 'Inter-Regular',
        style: 'Regular',
    }

    it('keeps a valid font list', () => {
        expect(parseCachedLocalFonts([inter])).toEqual([inter])
    })

    it('drops a list with a malformed entry', () => {
        expect(parseCachedLocalFonts([inter, { family: 1 }])).toEqual([])
        expect(parseCachedLocalFonts('Inter')).toEqual([])
    })
})
