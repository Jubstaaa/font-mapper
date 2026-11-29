import * as z from 'zod/mini'

import type { FontMap } from './chrome-storage.types'

const HEX_COLOR_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i

const optional = <T extends z.ZodMiniType>(schema: T) =>
    z.catch(z.optional(schema), undefined)

const rangedNumber = (min: number, max: number) =>
    z.number().check(z.gte(min), z.lte(max))

const currentMapping = z.object({
    bold: optional(z.literal(true)),
    color: optional(z.string().check(z.regex(HEX_COLOR_RE))),
    id: optional(z.string().check(z.minLength(1))),
    italic: optional(z.literal(true)),
    letterSpacing: optional(rangedNumber(-0.5, 1)),
    lineHeight: optional(rangedNumber(0.5, 5)),
    name: z.string(),
    scale: optional(
        z.number().check(
            z.gt(0),
            z.refine(value => value !== 1)
        )
    ),
    wordSpacing: optional(rangedNumber(-0.5, 2)),
})

const legacyStringMapping = z.pipe(
    z.string().check(z.minLength(1)),
    z.transform(name => ({ name }))
)

const legacyFontMapping = z.pipe(
    z.object({ font: z.string() }),
    z.transform(({ font }) => ({ name: font }))
)

const storedMapping = z.union([
    currentMapping,
    legacyStringMapping,
    legacyFontMapping,
])

export function normalizeMappings(raw: unknown): FontMap {
    if (!raw || typeof raw !== 'object') return {}
    const out: FontMap = {}
    for (const [source, value] of Object.entries(raw)) {
        const parsed = storedMapping.safeParse(value)
        if (parsed.success) out[source] = parsed.data
    }
    return out
}
