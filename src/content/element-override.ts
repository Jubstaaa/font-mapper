import type {
    FontMap,
    FontMapping,
    LocalFont,
} from '@/lib/chrome-storage.types'

import { isMappingInstalledLocally } from '@/lib/chrome-fonts'

import { type ChainMatch, matchChain, parseFontFamilyChain } from './font-chain'
import { overrideDeclarations, resolveLocalName } from './style-overrides'

interface InlineSnapshot {
    priority: string
    value: string
}

interface InstalledMapping {
    localName: string
    mapping: FontMapping
    signature: string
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

interface PlannedOverride {
    chain: string[]
    el: HTMLElement
    match: ChainMatch<InstalledMapping>
    sizePx: number
}

const MAPPED_ATTR = 'data-fm-mapped'

const overrides = new WeakMap<HTMLElement, OverrideState>()
let cachedFonts: LocalFont[] = []
let currentMappings: FontMap = {}
let lookup = new Map<string, InstalledMapping>()

export function applyToElements(elements: Iterable<HTMLElement>): void {
    const pending: HTMLElement[] = []

    for (const el of elements) {
        if (!isStillApplied(el)) {
            pending.push(el)
        }
    }

    const plans: PlannedOverride[] = []

    for (const el of pending) {
        const cs = window.getComputedStyle(el)

        if (!cs.fontFamily) {
            continue
        }

        const chain = parseFontFamilyChain(cs.fontFamily)
        const match = matchChain(chain, lookup)

        if (!match) {
            continue
        }

        const parsedSize = Number.parseFloat(cs.fontSize)

        plans.push({
            chain,
            el,
            match,
            sizePx: Number.isFinite(parsedSize) ? parsedSize : 16,
        })
    }

    for (const plan of plans) {
        writeOverride(plan)
    }
}

export function clearAllOverrides(): void {
    const els = document.querySelectorAll<HTMLElement>(`[${MAPPED_ATTR}]`)

    for (const el of els) {
        restoreElement(el)
    }
}

export function getOverrideState(node: Element): OverrideState | undefined {
    return node instanceof HTMLElement ? overrides.get(node) : undefined
}

export function hasMappings(): boolean {
    return lookup.size > 0
}

export function rebuildLookup(mappings: FontMap): void {
    currentMappings = mappings
    lookup = new Map()

    for (const [k, v] of Object.entries(mappings)) {
        if (v.name && isMappingInstalledLocally(v, cachedFonts)) {
            const localName = resolveLocalName(v, cachedFonts)

            lookup.set(k.toLowerCase(), {
                localName,
                mapping: v,
                signature: targetSignatureFor(v, localName),
            })
        }
    }
}

export function setCachedFonts(fonts: LocalFont[]): void {
    cachedFonts = fonts
    rebuildLookup(currentMappings)
}

export function walkAll(): void {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- lib.dom types this as non-null, but a document_start content script runs before it exists
    if (!document.body) {
        return
    }

    if (lookup.size === 0) {
        clearAllOverrides()

        return
    }

    applyToElements([
        document.body,
        ...document.body.querySelectorAll<HTMLElement>('*'),
    ])
}

function isStillApplied(el: HTMLElement): boolean {
    const existing = overrides.get(el)

    if (!existing) {
        return false
    }

    if (
        lookup.get(existing.sourceKey)?.signature === existing.targetSignature
    ) {
        return true
    }

    restoreElement(el)

    return false
}

function restoreElement(el: HTMLElement): void {
    const state = overrides.get(el)

    if (!state) {
        return
    }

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

function targetSignatureFor(mapping: FontMapping, localName: string): string {
    return [
        localName,
        mapping.scale ?? 1,
        mapping.bold ? 1 : 0,
        mapping.italic ? 1 : 0,
        mapping.lineHeight ?? '_',
        mapping.letterSpacing ?? '_',
        mapping.wordSpacing ?? '_',
        mapping.color ?? '_',
    ].join('|')
}

function writeOverride({ chain, el, match, sizePx }: PlannedOverride): void {
    const { localName, mapping, signature } = match.mapping
    const snapshots = {
        inlineColor: snapshotInline(el, 'color'),
        inlineFontFamily: snapshotInline(el, 'font-family'),
        inlineFontSize: snapshotInline(el, 'font-size'),
        inlineLetterSpacing: snapshotInline(el, 'letter-spacing'),
        inlineLineHeight: snapshotInline(el, 'line-height'),
        inlineWordSpacing: snapshotInline(el, 'word-spacing'),
    }

    for (const [property, value] of overrideDeclarations(
        mapping,
        localName,
        sizePx
    )) {
        el.style.setProperty(property, value, 'important')
    }

    el.setAttribute(MAPPED_ATTR, match.sourceKey)
    overrides.set(el, {
        ...snapshots,
        originalChain: chain,
        originalComputedSizePx: sizePx,
        sourceKey: match.sourceKey,
        targetSignature: signature,
    })
}
