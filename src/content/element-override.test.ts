// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import {
    applyToElement,
    clearAllOverrides,
    getOverrideState,
    rebuildLookup,
    setCachedFonts,
} from './element-override'

const installed = [
    {
        family: 'Inter',
        fullName: 'Inter Regular',
        postscriptName: 'Inter-Regular',
        style: 'Regular',
    },
]

let el: HTMLElement

beforeEach(() => {
    el = document.createElement('p')
    el.style.fontFamily = 'Helvetica, sans-serif'
    el.style.color = 'red'
    document.body.append(el)
    setCachedFonts(installed)
    rebuildLookup({ Helvetica: { color: '#112233', name: 'Inter' } })
})

afterEach(() => {
    clearAllOverrides()
    el.remove()
    rebuildLookup({})
    setCachedFonts([])
})

describe('applyToElement', () => {
    it('applies the mapped family and colour and records the state', () => {
        applyToElement(el)
        expect(el.style.getPropertyValue('font-family')).toBe('Inter')
        expect(el.style.getPropertyValue('color')).toBe('#112233')
        expect(el.getAttribute('data-fm-mapped')).toBe('helvetica')
        expect(getOverrideState(el)?.originalChain).toEqual([
            'Helvetica',
            'sans-serif',
        ])
    })

    it('restores the inline styles that were there before', () => {
        applyToElement(el)
        clearAllOverrides()
        expect(el.style.getPropertyValue('font-family')).toBe(
            'Helvetica, sans-serif'
        )
        expect(el.style.getPropertyValue('color')).toBe('red')
        expect(el.hasAttribute('data-fm-mapped')).toBe(false)
    })

    it('leaves elements alone when the target font is not installed', () => {
        setCachedFonts([])
        applyToElement(el)
        expect(el.hasAttribute('data-fm-mapped')).toBe(false)
    })

    it('re-applies when the mapping target changes', () => {
        applyToElement(el)
        rebuildLookup({ Helvetica: { name: 'Inter', scale: 1.2 } })
        applyToElement(el)
        expect(el.style.getPropertyValue('color')).toBe('red')
        expect(el.style.getPropertyValue('font-size')).not.toBe('')
    })
})
