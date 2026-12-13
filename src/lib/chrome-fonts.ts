import type { FontMapping, LocalFont } from './chrome-storage.types'

declare global {
    interface Window {
        queryLocalFonts?: () => Promise<LocalFont[]>
    }
}

export interface LocalFontFamilyVariants {
    bold: LocalFont | null
    boldItalic: LocalFont | null
    italic: LocalFont | null
    regular: LocalFont | null
}

export function countFamilies(fonts: Pick<LocalFont, 'family'>[]): number {
    return new Set(fonts.map(f => f.family)).size
}

export function getFamilyVariants(
    family: string,
    fonts: LocalFont[]
): LocalFontFamilyVariants {
    const matches = fonts.filter(f => f.family === family)

    if (!matches.length) {
        return { bold: null, boldItalic: null, italic: null, regular: null }
    }

    const found: LocalFontFamilyVariants = {
        bold: null,
        boldItalic: null,
        italic: null,
        regular: null,
    }

    for (const font of matches) {
        const slot = variantSlot(font.style)

        if (slot) {
            found[slot] ??= font
        }
    }

    let { regular } = found

    if (!regular) {
        const sorted = [...matches].sort(
            (a, b) => variantPriority(a.style) - variantPriority(b.style)
        )

        regular = sorted[0] ?? null
    }

    return { ...found, regular }
}

export function isLocalFontsApiAvailable(): boolean {
    return typeof window.queryLocalFonts === 'function'
}

export function isMappingInstalledLocally(
    mapping: Pick<FontMapping, 'id' | 'name'>,
    fonts: Pick<LocalFont, 'family' | 'fullName' | 'postscriptName'>[]
): boolean {
    return fonts.some(
        f =>
            f.family === mapping.name ||
            (mapping.id ? f.postscriptName === mapping.id : false) ||
            f.fullName === mapping.name
    )
}

export async function listLocalFonts(): Promise<LocalFont[]> {
    if (!window.queryLocalFonts) {
        throw new Error('LOCAL_FONTS_API_UNAVAILABLE')
    }

    const fonts = await window.queryLocalFonts()

    return fonts
        .map(f => ({
            family: f.family,
            fullName: f.fullName,
            postscriptName: f.postscriptName,
            style: f.style,
        }))
        .sort((a, b) => {
            const byFamily = a.family.localeCompare(b.family)

            if (byFamily !== 0) {
                return byFamily
            }

            return variantPriority(a.style) - variantPriority(b.style)
        })
}

function isBoldStyle(style: string): boolean {
    const s = style.toLowerCase().replaceAll(/\s+/g, '')

    if (!s.includes('bold')) {
        return false
    }

    if (s.includes('semibold') || s.includes('demibold')) {
        return false
    }

    if (s.includes('extrabold') || s.includes('ultrabold')) {
        return false
    }

    return true
}

function isItalicStyle(style: string): boolean {
    const s = style.toLowerCase()

    return s.includes('italic') || s.includes('oblique')
}

function isRegularStyle(style: string): boolean {
    const s = style.trim().toLowerCase()

    if (!s) {
        return true
    }

    return (
        s === 'regular' ||
        s === 'book' ||
        s === 'roman' ||
        s === 'plain' ||
        s === 'normal'
    )
}

function variantPriority(style: string): number {
    const s = style.toLowerCase()

    if (s === 'regular') {
        return 0
    }

    if (s === 'book' || s === 'roman' || s === 'plain' || s === 'normal') {
        return 1
    }

    if (s === 'medium') {
        return 2
    }

    if (s === 'light') {
        return 3
    }

    return 9
}

function variantSlot(style: string): keyof LocalFontFamilyVariants | null {
    const bold = isBoldStyle(style)
    const italic = isItalicStyle(style)

    if (bold && italic) {
        return 'boldItalic'
    }

    if (bold) {
        return 'bold'
    }

    if (italic) {
        return 'italic'
    }

    return isRegularStyle(style) ? 'regular' : null
}
