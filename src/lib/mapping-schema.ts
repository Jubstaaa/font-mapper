import * as z from 'zod/mini'

const HEX_COLOR_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i

const optional = <T extends z.ZodMiniType>(schema: T) =>
    z.catch(z.optional(schema), undefined)

const rangedNumber = ({ max, min }: { max: number; min: number }) =>
    z.number().check(z.gte(min), z.lte(max))

const MAPPING_LIMITS = {
    letterSpacing: { max: 1, min: -0.5 },
    lineHeight: { max: 5, min: 0.5 },
    wordSpacing: { max: 2, min: -0.5 },
} as const

const currentMapping = z.object({
    bold: optional(z.literal(true)),
    color: optional(z.string().check(z.regex(HEX_COLOR_RE))),
    id: optional(z.string().check(z.minLength(1))),
    italic: optional(z.literal(true)),
    letterSpacing: optional(rangedNumber(MAPPING_LIMITS.letterSpacing)),
    lineHeight: optional(rangedNumber(MAPPING_LIMITS.lineHeight)),
    name: z.string(),
    scale: optional(
        z.number().check(
            z.gt(0),
            z.refine(value => value !== 1)
        )
    ),
    wordSpacing: optional(rangedNumber(MAPPING_LIMITS.wordSpacing)),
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

export const cachedLocalFontsSchema = z.array(
    z.object({
        family: z.string(),
        fullName: z.string(),
        postscriptName: z.string(),
        style: z.string(),
    })
)

export type FontMapping = z.infer<typeof currentMapping>
export type LocalFont = z.infer<typeof cachedLocalFontsSchema>[number]

export function normalizeMappings(raw: unknown): Record<string, FontMapping> {
    if (!raw || typeof raw !== 'object') {
        return {}
    }

    const out: Record<string, FontMapping> = {}

    for (const [source, value] of Object.entries(raw)) {
        if (source === '__proto__') {
            continue
        }

        const parsed = storedMapping.safeParse(value)

        if (parsed.success) {
            out[source] = parsed.data
        }
    }

    return out
}
