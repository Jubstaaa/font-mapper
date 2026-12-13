// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
    applyToElements,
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

describe('applyToElements', () => {
    it('applies the mapped family and colour and records the state', () => {
        applyToElements([el])
        expect(el.style.getPropertyValue('font-family')).toBe('Inter')
        expect(el.style.getPropertyValue('color')).toBe('#112233')
        expect(el.getAttribute('data-fm-mapped')).toBe('helvetica')
        expect(getOverrideState(el)?.originalChain).toEqual([
            'Helvetica',
            'sans-serif',
        ])
    })

    it('restores the inline styles that were there before', () => {
        applyToElements([el])
        clearAllOverrides()
        expect(el.style.getPropertyValue('font-family')).toBe(
            'Helvetica, sans-serif'
        )
        expect(el.style.getPropertyValue('color')).toBe('red')
        expect(el.hasAttribute('data-fm-mapped')).toBe(false)
    })

    it('leaves elements alone when the target font is not installed', () => {
        setCachedFonts([])
        applyToElements([el])
        expect(el.hasAttribute('data-fm-mapped')).toBe(false)
    })

    it('re-applies when the mapping target changes', () => {
        applyToElements([el])
        rebuildLookup({ Helvetica: { name: 'Inter', scale: 1.2 } })
        applyToElements([el])
        expect(el.style.getPropertyValue('color')).toBe('red')
        expect(el.style.getPropertyValue('font-size')).not.toBe('')
    })
})

describe('matching', () => {
    it('skips a mapped family whose target is not installed and uses the next one', () => {
        el.style.fontFamily = 'Helvetica, Arial'
        rebuildLookup({
            Arial: { name: 'Inter' },
            Helvetica: { name: 'Missing' },
        })
        applyToElements([el])
        expect(el.getAttribute('data-fm-mapped')).toBe('arial')
    })
})

describe('batching', () => {
    it('reads every computed style before writing any override', () => {
        const other = document.createElement('p')

        other.style.fontFamily = 'Helvetica'
        document.body.append(other)
        const calls: string[] = []
        const getComputedStyle = window.getComputedStyle.bind(window)
        const setProperty = CSSStyleDeclaration.prototype.setProperty

        vi.spyOn(window, 'getComputedStyle').mockImplementation(node => {
            calls.push('read')

            return getComputedStyle(node)
        })
        vi.spyOn(
            CSSStyleDeclaration.prototype,
            'setProperty'
        ).mockImplementation(function (this: CSSStyleDeclaration, ...args) {
            calls.push('write')
            setProperty.apply(this, args)
        })

        applyToElements([el, other])

        expect(calls.lastIndexOf('read')).toBeLessThan(calls.indexOf('write'))
        expect(other.getAttribute('data-fm-mapped')).toBe('helvetica')
        vi.restoreAllMocks()
        other.remove()
    })
})
