import type { FontMap } from './chrome-storage.types'

export const POPUP_PORT_NAME = 'font-mapper-popup'

export interface ApplyMappingsResponse {
    ok: true
}

export type ExtensionMessage =
    | ApplyMappingsMessage
    | ClearHighlightMessage
    | GetUsedFontsMessage
    | HighlightFontMessage

export interface GetUsedFontsResponse {
    fonts: string[]
    hostname: string
}

export type PortMessage = ClearHighlightMessage | HighlightFontMessage

interface ApplyMappingsMessage {
    mappings: FontMap
    type: 'APPLY_MAPPINGS'
}

interface ClearHighlightMessage {
    type: 'CLEAR_HIGHLIGHT'
}

interface GetUsedFontsMessage {
    type: 'GET_USED_FONTS'
}

interface HighlightFontMessage {
    font: string
    type: 'HIGHLIGHT_FONT'
}

export function sendToTab<TResponse>(
    tabId: number,
    message: ExtensionMessage
): Promise<TResponse | undefined> {
    return chrome.tabs
        .sendMessage<ExtensionMessage, TResponse>(tabId, message)
        .catch(() => undefined)
}
