import { type Dispatch, type SetStateAction, useCallback } from 'react'
import { useDebouncedCallback } from 'use-debounce'

import type { FontMap, FontMapping } from '@/lib/chrome-storage.types'

import { type ApplyMappingsResponse, sendToTab } from '@/lib/chrome-messaging'
import { saveMappingsForHost } from '@/lib/chrome-storage'

import { changeTarget } from './mapping-edits'

const PERSIST_DEBOUNCE_MS = 200

interface MappingEditorInput {
    hostname: string
    localFontIndex: Map<string, string>
    mappings: FontMap
    setMappings: Dispatch<SetStateAction<FontMap>>
    tabId: null | number
}

export function useMappingEditor({
    hostname,
    localFontIndex,
    mappings,
    setMappings,
    tabId,
}: MappingEditorInput) {
    const persistDebounced = useDebouncedCallback(
        (host: string, next: FontMap) => void saveMappingsForHost(host, next),
        PERSIST_DEBOUNCE_MS
    )

    const persistNow = useCallback(
        async (host: string, next: FontMap) => {
            persistDebounced.cancel()
            await saveMappingsForHost(host, next)
        },
        [persistDebounced]
    )

    const sendApply = useCallback(
        (next: FontMap) => {
            if (tabId != null) {
                void sendToTab<ApplyMappingsResponse>(tabId, {
                    mappings: next,
                    type: 'APPLY_MAPPINGS',
                })
            }
        },
        [tabId]
    )

    const handleChange = useCallback(
        async (source: string, target: null | string) => {
            const next = changeTarget(mappings, source, target, localFontIndex)
            setMappings(next)
            await persistNow(hostname, next)
            sendApply(next)
        },
        [mappings, hostname, localFontIndex, persistNow, sendApply, setMappings]
    )

    const patchMapping = useCallback(
        (source: string, patch: Partial<FontMapping>) => {
            const current = mappings[source]
            if (!current) return
            const next: FontMap = {
                ...mappings,
                [source]: { ...current, ...patch },
            }
            setMappings(next)
            sendApply(next)
            persistDebounced(hostname, next)
        },
        [mappings, hostname, persistDebounced, sendApply, setMappings]
    )

    const handleScaleChange = useCallback(
        (source: string, scale: number) => {
            patchMapping(source, { scale: scale === 1 ? undefined : scale })
        },
        [patchMapping]
    )

    const handleStyleChange = useCallback(
        (source: string, style: { bold?: boolean; italic?: boolean }) => {
            patchMapping(source, {
                bold: style.bold ? true : undefined,
                italic: style.italic ? true : undefined,
            })
        },
        [patchMapping]
    )

    const handleLineHeightChange = useCallback(
        (source: string, value: number | undefined) => {
            patchMapping(source, { lineHeight: value })
        },
        [patchMapping]
    )

    const handleLetterSpacingChange = useCallback(
        (source: string, value: number | undefined) => {
            patchMapping(source, { letterSpacing: value })
        },
        [patchMapping]
    )

    const handleWordSpacingChange = useCallback(
        (source: string, value: number | undefined) => {
            patchMapping(source, { wordSpacing: value })
        },
        [patchMapping]
    )

    const handleColorChange = useCallback(
        (source: string, value: string | undefined) => {
            patchMapping(source, { color: value })
        },
        [patchMapping]
    )

    const handleReset = useCallback(async () => {
        setMappings({})
        await persistNow(hostname, {})
        sendApply({})
    }, [hostname, persistNow, sendApply, setMappings])

    return {
        handleChange,
        handleColorChange,
        handleLetterSpacingChange,
        handleLineHeightChange,
        handleReset,
        handleScaleChange,
        handleStyleChange,
        handleWordSpacingChange,
    }
}
