import { describe, expect, it } from 'vitest'

import { normalizeMappings } from './mapping-schema'

describe('normalizeMappings', () => {
    it('drops a __proto__ key instead of swapping the prototype', () => {
        const out = normalizeMappings(
            JSON.parse('{"__proto__":{"name":"X"},"a":"A"}')
        )

        expect(Object.getPrototypeOf(out)).toBe(Object.prototype)
        expect(Object.keys(out)).toEqual(['a'])
    })

    it('prefers the current shape over a legacy font key', () => {
        expect(
            normalizeMappings({ Arial: { font: 'Old', name: 'New' } })
        ).toEqual({ Arial: { name: 'New' } })
    })

    it('falls back to the legacy font key when name is not a string', () => {
        expect(normalizeMappings({ Arial: { font: 'Old', name: 7 } })).toEqual({
            Arial: { name: 'Old' },
        })
    })

    it('drops empty legacy strings and non-object values', () => {
        expect(
            normalizeMappings({ a: '', b: 5, c: null, d: ['x'], e: true })
        ).toEqual({})
    })

    it('keeps an empty name in the current shape', () => {
        expect(normalizeMappings({ a: { name: '' } })).toEqual({
            a: { name: '' },
        })
    })

    it('ignores non-finite numbers, empty ids and truthy-but-not-true flags', () => {
        const result = normalizeMappings({
            a: {
                bold: 1,
                id: '',
                italic: 'true',
                letterSpacing: Infinity,
                name: 'x',
                scale: Number.NaN,
            },
        })

        expect(result.a).toEqual({ name: 'x' })
    })

    it('rejects out-of-range values instead of clamping them', () => {
        const result = normalizeMappings({
            a: {
                lineHeight: 5.1,
                name: 'x',
                scale: 1,
                wordSpacing: -0.6,
            },
        })

        expect(result.a).toEqual({ name: 'x' })
    })

    it('treats non-object input as empty', () => {
        expect(normalizeMappings(null)).toEqual({})
        expect(normalizeMappings('x')).toEqual({})
    })
})
