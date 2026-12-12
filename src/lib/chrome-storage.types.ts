import type { FontMapping, LocalFont } from './mapping-schema'

export interface ExportPayload {
    exportedAt: string
    mappings: FontMapStore
    version: 1
}

export type FontMap = Record<string, FontMapping>
export type { FontMapping, LocalFont }

export type FontMapStore = Record<string, FontMap>
