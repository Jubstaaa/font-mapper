import type { FontMap, LocalFont } from '@/lib/chrome-storage.types'

import { getFamilyVariants } from '@/lib/chrome-fonts'

export interface FontIndex {
    familyOptions: string[]
    localFontIndex: Map<string, string>
}

export function buildFontIndex(localFonts: LocalFont[]): FontIndex {
    const familyOptions = [...new Set(localFonts.map(font => font.family))]
    const localFontIndex = new Map<string, string>()

    for (const family of familyOptions) {
        const target = getFamilyVariants(family, localFonts).regular

        if (target) {
            localFontIndex.set(family, target.postscriptName)
        }
    }

    return { familyOptions, localFontIndex }
}

export function changeTarget(
    mappings: FontMap,
    source: string,
    target: null | string,
    localFontIndex: Map<string, string>
): FontMap {
    if (target === null) {
        return Object.fromEntries(
            Object.entries(mappings).filter(([key]) => key !== source)
        )
    }

    const psName = localFontIndex.get(target)
    const prevScale = mappings[source]?.scale

    return {
        ...mappings,
        [source]: {
            name: target,
            ...(psName ? { id: psName } : {}),
            ...(prevScale ? { scale: prevScale } : {}),
        },
    }
}

export function listSources(usedFonts: string[], mappings: FontMap): string[] {
    const used = new Set(usedFonts)
    const orphans = Object.keys(mappings)
        .filter(key => !used.has(key))
        .sort((a, b) => a.localeCompare(b))

    return [...usedFonts, ...orphans]
}
