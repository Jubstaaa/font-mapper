import { describe, expect, it } from 'vitest'

import type { LocalFont } from '@/lib/chrome-storage.types'

import { overrideDeclarations, resolveLocalName } from './style-overrides'

const font = (family: string, style: string): LocalFont => ({
    family,
    fullName: `${family} ${style}`,
    postscriptName: `${family}-${style}`,
    style,
})

const inter = [
    font('Inter', 'Regular'),
    font('Inter', 'Bold'),
    font('Inter', 'Italic'),
    font('Inter', 'Bold Italic'),
]

describe('resolveLocalName', () => {
    it('uses the stored id, then the name, when no style is requested', () => {
        expect(
            resolveLocalName({ id: 'Inter-Regular', name: 'Inter' }, inter)
        ).toBe('Inter-Regular')
        expect(resolveLocalName({ name: 'Inter' }, inter)).toBe('Inter')
    })

    it('picks the matching bold, italic and bold-italic faces', () => {
        expect(resolveLocalName({ bold: true, name: 'Inter' }, inter)).toBe(
            'Inter-Bold'
        )
        expect(resolveLocalName({ italic: true, name: 'Inter' }, inter)).toBe(
            'Inter-Italic'
        )
        expect(
            resolveLocalName({ bold: true, italic: true, name: 'Inter' }, inter)
        ).toBe('Inter-Bold Italic')
    })

    it('falls back from bold-italic to bold, then italic, then regular', () => {
        const noBoldItalic = inter.filter(f => f.style !== 'Bold Italic')

        expect(
            resolveLocalName(
                { bold: true, italic: true, name: 'Inter' },
                noBoldItalic
            )
        ).toBe('Inter-Bold')
        const onlyRegularItalic = [
            font('Inter', 'Regular'),
            font('Inter', 'Italic'),
        ]

        expect(
            resolveLocalName(
                { bold: true, italic: true, name: 'Inter' },
                onlyRegularItalic
            )
        ).toBe('Inter-Italic')
        expect(
            resolveLocalName({ bold: true, name: 'Inter' }, [
                font('Inter', 'Regular'),
            ])
        ).toBe('Inter-Regular')
    })

    it('ignores styles when the font cache is empty', () => {
        expect(
            resolveLocalName({ bold: true, id: 'X', name: 'Inter' }, [])
        ).toBe('X')
    })
})

describe('overrideDeclarations', () => {
    it('always sets the quoted family and nothing else for a bare mapping', () => {
        expect(overrideDeclarations({ name: 'Inter' }, 'Inter', 16)).toEqual([
            ['font-family', 'Inter'],
        ])
    })

    it('scales the font size from the original size, to 3 decimals', () => {
        expect(
            overrideDeclarations({ name: 'Inter', scale: 1.1 }, 'Inter', 15)
        ).toContainEqual(['font-size', '16.500px'])
    })

    it('skips a scale of 1, a non-positive line height and non-finite numbers', () => {
        expect(
            overrideDeclarations(
                {
                    lineHeight: 0,
                    name: 'Inter',
                    scale: 1,
                    wordSpacing: Number.NaN,
                },
                'Inter',
                16
            )
        ).toEqual([['font-family', 'Inter']])
    })

    it('emits spacing in em, line height unitless and a colour', () => {
        expect(
            overrideDeclarations(
                {
                    color: '#112233',
                    letterSpacing: 0,
                    lineHeight: 1.5,
                    name: 'Inter',
                    wordSpacing: -0.25,
                },
                'Inter',
                16
            )
        ).toEqual([
            ['font-family', 'Inter'],
            ['line-height', '1.5'],
            ['letter-spacing', '0em'],
            ['word-spacing', '-0.25em'],
            ['color', '#112233'],
        ])
    })
})
