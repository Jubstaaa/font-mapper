import type { FontMapping, LocalFont } from '@/lib/chrome-storage.types'

import { getFamilyVariants } from '@/lib/chrome-fonts'
import { quoteFamily } from '@/lib/font-family'

export type StyleDeclaration = readonly [property: string, value: string]

const isFiniteNumber = (value: unknown): value is number =>
    typeof value === 'number' && Number.isFinite(value)

export function overrideDeclarations(
    mapping: FontMapping,
    localName: string,
    originalSizePx: number
): StyleDeclaration[] {
    const declarations: StyleDeclaration[] = [
        ['font-family', quoteFamily(localName)],
    ]

    if (
        isFiniteNumber(mapping.scale) &&
        mapping.scale > 0 &&
        mapping.scale !== 1
    ) {
        declarations.push([
            'font-size',
            `${(originalSizePx * mapping.scale).toFixed(3)}px`,
        ])
    }

    if (isFiniteNumber(mapping.lineHeight) && mapping.lineHeight > 0) {
        declarations.push(['line-height', String(mapping.lineHeight)])
    }

    if (isFiniteNumber(mapping.letterSpacing)) {
        declarations.push(['letter-spacing', `${mapping.letterSpacing}em`])
    }

    if (isFiniteNumber(mapping.wordSpacing)) {
        declarations.push(['word-spacing', `${mapping.wordSpacing}em`])
    }

    if (typeof mapping.color === 'string' && mapping.color) {
        declarations.push(['color', mapping.color])
    }

    return declarations
}

export function resolveLocalName(
    mapping: FontMapping,
    fonts: LocalFont[]
): string {
    if (fonts.length && (mapping.bold || mapping.italic)) {
        const target = pickVariant(
            mapping,
            getFamilyVariants(mapping.name, fonts)
        )

        if (target) {
            return target.postscriptName
        }
    }

    return mapping.id || mapping.name
}

function pickVariant(
    mapping: FontMapping,
    variants: ReturnType<typeof getFamilyVariants>
) {
    if (mapping.bold && mapping.italic && variants.boldItalic) {
        return variants.boldItalic
    }

    if (mapping.bold && variants.bold) {
        return variants.bold
    }

    if (mapping.italic && variants.italic) {
        return variants.italic
    }

    return variants.regular
}
