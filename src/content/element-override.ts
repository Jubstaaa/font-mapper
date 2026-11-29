import type {
    CachedLocalFont,
    FontMap,
    FontMapping,
} from '@/lib/chrome-storage.types'

import { isMappingInstalledLocally } from '@/lib/chrome-fonts'

import { matchChain, parseFontFamilyChain } from './font-chain'
import { overrideDeclarations, resolveLocalName } from './style-overrides'

interface InlineSnapshot {
    priority: string
    value: string
}

interface OverrideState {
    inlineColor: InlineSnapshot
    inlineFontFamily: InlineSnapshot
    inlineFontSize: InlineSnapshot
    inlineLetterSpacing: InlineSnapshot
    inlineLineHeight: InlineSnapshot
    inlineWordSpacing: InlineSnapshot
    originalChain: string[]
    originalComputedSizePx: number
    sourceKey: string
    targetSignature: string
}

const MAPPED_ATTR = 'data-fm-mapped'

const overrides = new WeakMap<HTMLElement, OverrideState>()
let cachedFonts: CachedLocalFont[] = []
let lookup = new Map<string, FontMapping>()

export function applyToElement(el: HTMLElement): void {
    if (isStillApplied(el)) return

    const cs = window.getComputedStyle(el)
    if (!cs.fontFamily) return

    const chain = parseFontFamilyChain(cs.fontFamily)
    const match = matchChain(chain, lookup)
    if (!match) return
    if (!isMappingInstalledLocally(match.mapping, cachedFonts)) return

    const parsedSize = Number.parseFloat(cs.fontSize)
    const originalSizePx = Number.isFinite(parsedSize) ? parsedSize : 16

    const snapshots = {
        inlineColor: snapshotInline(el, 'color'),
        inlineFontFamily: snapshotInline(el, 'font-family'),
        inlineFontSize: snapshotInline(el, 'font-size'),
        inlineLetterSpacing: snapshotInline(el, 'letter-spacing'),
        inlineLineHeight: snapshotInline(el, 'line-height'),
        inlineWordSpacing: snapshotInline(el, 'word-spacing'),
    }

    for (const [property, value] of overrideDeclarations(
        match.mapping,
        cachedFonts,
        originalSizePx
    )) {
        el.style.setProperty(property, value, 'important')
    }

    el.setAttribute(MAPPED_ATTR, match.sourceKey)
    overrides.set(el, {
        sourceKey: match.sourceKey,
        targetSignature: targetSignatureFor(match.mapping),
        ...snapshots,
        originalChain: chain,
        originalComputedSizePx: originalSizePx,
    })
}

export function clearAllOverrides(): void {
    const els = document.querySelectorAll<HTMLElement>(`[${MAPPED_ATTR}]`)
    for (const el of els) restoreElement(el)
}

export function getOverrideState(node: Element): OverrideState | undefined {
    return node instanceof HTMLElement ? overrides.get(node) : undefined
}

export function hasMappings(): boolean {
    return lookup.size > 0
}

export function rebuildLookup(mappings: FontMap): void {
    lookup = new Map()
    for (const [k, v] of Object.entries(mappings)) {
        if (v.name) lookup.set(k.toLowerCase(), v)
    }
}

export function setCachedFonts(fonts: CachedLocalFont[]): void {
    cachedFonts = fonts
}

export function walkAll(): void {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- lib.dom types this as non-null, but a document_start content script runs before it exists
    if (!document.body) return
    if (lookup.size === 0) {
        clearAllOverrides()
        return
    }
    const nodes = document.body.querySelectorAll<HTMLElement>('*')
    applyToElement(document.body)
    for (const node of nodes) applyToElement(node)
}

function isStillApplied(el: HTMLElement): boolean {
    const existing = overrides.get(el)
    if (!existing) return false
    const stillMapped = lookup.get(existing.sourceKey)
    if (
        stillMapped &&
        targetSignatureFor(stillMapped) === existing.targetSignature
    ) {
        return true
    }
    restoreElement(el)
    return false
}

function restoreElement(el: HTMLElement): void {
    const state = overrides.get(el)
    if (!state) return
    restoreInline(el, 'font-family', state.inlineFontFamily)
    restoreInline(el, 'font-size', state.inlineFontSize)
    restoreInline(el, 'line-height', state.inlineLineHeight)
    restoreInline(el, 'letter-spacing', state.inlineLetterSpacing)
    restoreInline(el, 'word-spacing', state.inlineWordSpacing)
    restoreInline(el, 'color', state.inlineColor)
    el.removeAttribute(MAPPED_ATTR)
    overrides.delete(el)
}

function restoreInline(
    el: HTMLElement,
    prop: string,
    snap: InlineSnapshot
): void {
    if (snap.value) {
        el.style.setProperty(prop, snap.value, snap.priority)
    } else {
        el.style.removeProperty(prop)
    }
}

function snapshotInline(el: HTMLElement, prop: string): InlineSnapshot {
    return {
        priority: el.style.getPropertyPriority(prop),
        value: el.style.getPropertyValue(prop),
    }
}

function targetSignatureFor(mapping: FontMapping): string {
    return [
        resolveLocalName(mapping, cachedFonts),
        mapping.scale ?? 1,
        mapping.bold ? 1 : 0,
        mapping.italic ? 1 : 0,
        mapping.lineHeight ?? '_',
        mapping.letterSpacing ?? '_',
        mapping.wordSpacing ?? '_',
        mapping.color ?? '_',
    ].join('|')
}
