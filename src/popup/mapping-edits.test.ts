import { describe, expect, it } from 'vitest'

import type { LocalFont } from '@/lib/chrome-storage.types'
import type { FontMap } from '@/lib/chrome-storage.types'

import { buildFontIndex, changeTarget, listSources } from './mapping-edits'

const font = (family: string, style: string): LocalFont => ({
    family,
    fullName: `${family} ${style}`,
    postscriptName: `${family}-${style}`,
    style,
})

describe('buildFontIndex', () => {
    it('lists each family once, in first-seen order, with its regular face', () => {
        const { familyOptions, localFontIndex } = buildFontIndex([
            font('Inter', 'Bold'),
            font('Inter', 'Regular'),
            font('Lora', 'Regular'),
        ])

        expect(familyOptions).toEqual(['Inter', 'Lora'])
        expect(localFontIndex.get('Inter')).toBe('Inter-Regular')
        expect(localFontIndex.get('Lora')).toBe('Lora-Regular')
    })
})

describe('changeTarget', () => {
    const index = new Map([['Inter', 'Inter-Regular']])

    it('removes the mapping when the target is cleared', () => {
        const mappings: FontMap = {
            Arial: { name: 'Inter' },
            Times: { name: 'x' },
        }

        expect(changeTarget(mappings, 'Arial', null, index)).toEqual({
            Times: { name: 'x' },
        })
    })

    it('sets the target with its local id and keeps the previous scale only', () => {
        const mappings: FontMap = {
            Arial: { bold: true, name: 'Old', scale: 1.2 },
        }

        expect(changeTarget(mappings, 'Arial', 'Inter', index)).toEqual({
            Arial: { id: 'Inter-Regular', name: 'Inter', scale: 1.2 },
        })
    })

    it('omits the id for a family that is not installed locally', () => {
        expect(changeTarget({}, 'Arial', 'Web Font', index)).toEqual({
            Arial: { name: 'Web Font' },
        })
    })
})

describe('listSources', () => {
    it('puts used fonts first, then mapped fonts that are not on the page sorted', () => {
        const mappings: FontMap = {
            Alpha: { name: 'b' },
            Used: { name: 'c' },
            Zed: { name: 'a' },
        }

        expect(listSources(['Used', 'Other'], mappings)).toEqual([
            'Used',
            'Other',
            'Alpha',
            'Zed',
        ])
    })
})
