import { useCallback, useEffect, useRef } from 'react'

import { POPUP_PORT_NAME, type PortMessage } from '@/lib/chrome-messaging'
import { logIgnored } from '@/lib/ignore-error'

export function useHighlightPort(tabId: null | number) {
    const portRef = useRef<chrome.runtime.Port | null>(null)

    useEffect(() => {
        if (tabId == null) {
            return
        }

        try {
            const port = chrome.tabs.connect(tabId, { name: POPUP_PORT_NAME })

            portRef.current = port
            port.onDisconnect.addListener(() => {
                portRef.current = null
            })

            return () => {
                try {
                    port.disconnect()
                } catch (error) {
                    logIgnored('port disconnect')(error)
                }

                portRef.current = null
            }
        } catch (error) {
            logIgnored('tab connect')(error)

            return
        }
    }, [tabId])

    return useCallback((source: string, hovering: boolean) => {
        const port = portRef.current

        if (!port) {
            return
        }

        try {
            const message: PortMessage = hovering
                ? { font: source, type: 'HIGHLIGHT_FONT' }
                : { type: 'CLEAR_HIGHLIGHT' }

            port.postMessage(message)
        } catch (error) {
            logIgnored('highlight message')(error)
        }
    }, [])
}
