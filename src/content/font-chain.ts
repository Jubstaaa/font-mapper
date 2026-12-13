import valueParser from 'postcss-value-parser'

import { CSS_WIDE_KEYWORDS } from '@/lib/font-family'

export interface ChainMatch<T> {
    mapping: T
    sourceKey: string
}

export function matchChain<T>(
    chain: string[],
    lookup: Map<string, T>
): ChainMatch<T> | null {
    for (const font of chain) {
        const key = font.toLowerCase()

        if (CSS_WIDE_KEYWORDS.has(key)) {
            continue
        }

        const mapping = lookup.get(key)

        if (mapping) {
            return { mapping, sourceKey: key }
        }
    }

    return null
}

export function parseFontFamilyChain(value: string): string[] {
    const parts: string[] = []
    let buf = ''

    const flush = () => {
        const name = buf.trim()

        if (name) {
            parts.push(name)
        }

        buf = ''
    }

    for (const node of valueParser(value).nodes) {
        if (node.type === 'div' && node.value === ',') {
            flush()
        } else if (node.type === 'space') {
            if (!buf.endsWith(' ')) {
                buf += ' '
            }
        } else if (node.type === 'string') {
            buf += node.value.replaceAll(/\\(.)/gs, '$1')
        } else {
            buf += valueParser.stringify(node)
        }
    }

    flush()

    return parts
}

export function pickPickerName(value: string): null | string {
    const trimmed = value.trim().replaceAll(/^["']|["']$/g, '')

    if (!trimmed) {
        return null
    }

    if (CSS_WIDE_KEYWORDS.has(trimmed.toLowerCase())) {
        return null
    }

    return trimmed
}
