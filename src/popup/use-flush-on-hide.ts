import { useEffect } from 'react'

interface Flushable {
    flush: () => unknown
}

export function useFlushOnHide(debounced: Flushable): void {
    useEffect(() => {
        const flush = () => {
            debounced.flush()
        }

        const flushWhenHidden = () => {
            if (document.visibilityState === 'hidden') {
                flush()
            }
        }

        window.addEventListener('pagehide', flush)
        document.addEventListener('visibilitychange', flushWhenHidden)

        return () => {
            window.removeEventListener('pagehide', flush)
            document.removeEventListener('visibilitychange', flushWhenHidden)
        }
    }, [debounced])
}
