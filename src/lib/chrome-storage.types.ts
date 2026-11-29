import type { FontMapping } from './mapping-schema'

export interface CachedLocalFont {
    family: string
    fullName: string
    postscriptName: string
    style: string
}

export interface ExportPayload {
    exportedAt: string
    mappings: FontMapStore
    version: 1
}

export type FontMap = Record<string, FontMapping>
export type { FontMapping }

export type FontMapStore = Record<string, FontMap>
