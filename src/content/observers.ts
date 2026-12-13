import { debounce } from 'es-toolkit/function'

import {
    applyToElements,
    clearAllOverrides,
    hasMappings,
    walkAll,
} from './element-override'

function runIdle(cb: () => void, timeout = 200): void {
    if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(cb, { timeout })
    } else {
        setTimeout(cb, 0)
    }
}

let scheduledWalk = false

export function scheduleWalk(): void {
    if (scheduledWalk) {
        return
    }

    scheduledWalk = true
    runIdle(() => {
        scheduledWalk = false
        walkAll()
    })
}

const pendingNew = new Set<HTMLElement>()
let pendingFlushScheduled = false

function flushPending(): void {
    pendingFlushScheduled = false

    if (!hasMappings()) {
        pendingNew.clear()

        return
    }

    const elements = [...pendingNew].flatMap(el =>
        el.isConnected ? [el, ...el.querySelectorAll<HTMLElement>('*')] : []
    )

    pendingNew.clear()
    applyToElements(elements)
}

function schedulePendingFlush(): void {
    if (pendingFlushScheduled) {
        return
    }

    pendingFlushScheduled = true
    runIdle(flushPending)
}

const domObserver = new MutationObserver(records => {
    if (!hasMappings()) {
        return
    }

    for (const record of records) {
        for (const node of record.addedNodes) {
            if (node instanceof HTMLElement) {
                pendingNew.add(node)
            }
        }
    }

    if (pendingNew.size > 0) {
        schedulePendingFlush()
    }
})

export function startObservers(): void {
    const root = document.documentElement

    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- lib.dom types this as non-null, but a document_start content script runs before it exists
    if (root) {
        domObserver.observe(root, { childList: true, subtree: true })
    }
}

export const onResize = debounce(() => {
    if (!hasMappings()) {
        return
    }

    clearAllOverrides()
    walkAll()
}, 200)
