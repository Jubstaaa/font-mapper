import type { ManifestV3Export } from '@crxjs/vite-plugin'

import { describe, expect, it } from 'vitest'

import manifestExport from './manifest.config'

async function resolveManifest(manifest: ManifestV3Export) {
    return typeof manifest === 'function'
        ? manifest({ command: 'build', mode: 'production' })
        : manifest
}

describe('manifest', () => {
    it('asks for no site up front, only http(s) sites the user allows one by one, with the one pattern a per-site request is a subset of', async () => {
        const manifest = await resolveManifest(manifestExport)

        expect(manifest.host_permissions).toBeUndefined()
        expect(manifest.content_scripts).toBeUndefined()
        expect(manifest.optional_host_permissions).toEqual(['*://*/*'])
    })
})
