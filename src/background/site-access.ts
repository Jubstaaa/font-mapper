import contentScript from '@/content/content.ts?script&iife'
import { logIgnored } from '@/lib/ignore-error'
import { SYNC_SITE_ACCESS } from '@/lib/site-access'

const CONTENT_SCRIPT_ID = 'font-mapper'

let queue = Promise.resolve()

export function registerSiteAccessListeners(): void {
    chrome.permissions.onAdded.addListener(() => {
        void syncContentScripts()
    })
    chrome.permissions.onRemoved.addListener(() => {
        void syncContentScripts()
    })
    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
        if (message !== SYNC_SITE_ACCESS) {
            return false
        }

        void syncContentScripts().then(() => {
            sendResponse()
        })

        return true
    })
}

export function syncContentScripts(): Promise<void> {
    queue = queue
        .then(registerForGrantedSites)
        .catch(logIgnored('content script registration'))

    return queue
}

async function registerForGrantedSites(): Promise<void> {
    const { origins = [] } = await chrome.permissions.getAll()

    await chrome.scripting.unregisterContentScripts()

    if (!origins.length) {
        return
    }

    await chrome.scripting.registerContentScripts([
        {
            allFrames: false,
            id: CONTENT_SCRIPT_ID,
            js: [contentScript],
            matches: origins,
            runAt: 'document_start',
        },
    ])
}
