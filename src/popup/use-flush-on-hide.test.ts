import { renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useFlushOnHide } from './use-flush-on-hide'

function setVisibility(state: DocumentVisibilityState): void {
    Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        value: state,
    })
}

afterEach(() => {
    setVisibility('visible')
})

describe('useFlushOnHide', () => {
    it('flushes when the popup page is hidden or torn down', () => {
        const debounced = { flush: vi.fn() }

        renderHook(() => {
            useFlushOnHide(debounced)
        })

        document.dispatchEvent(new Event('visibilitychange'))
        expect(debounced.flush).not.toHaveBeenCalled()

        setVisibility('hidden')
        document.dispatchEvent(new Event('visibilitychange'))
        expect(debounced.flush).toHaveBeenCalledOnce()

        window.dispatchEvent(new Event('pagehide'))
        expect(debounced.flush).toHaveBeenCalledTimes(2)
    })

    it('stops listening after unmount', () => {
        const debounced = { flush: vi.fn() }
        const { unmount } = renderHook(() => {
            useFlushOnHide(debounced)
        })

        unmount()
        window.dispatchEvent(new Event('pagehide'))
        expect(debounced.flush).not.toHaveBeenCalled()
    })
})
