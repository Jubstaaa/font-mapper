import { syncLocalCopies } from '@/lib/chrome-storage'
import { migrateMappingsToSync } from '@/lib/chrome-storage-migration'
import { logIgnored } from '@/lib/ignore-error'

import { refreshAllBadges } from './badge'
import { syncContentScripts } from './site-access'

export function registerLifecycleListeners(): void {
    chrome.runtime.onInstalled.addListener(({ reason }) => {
        if (reason === 'install') {
            openOptionsTab()
        }

        void syncContentScripts()
        runMigrationThenRefreshBadges()
    })

    chrome.runtime.onStartup.addListener(() => {
        runMigrationThenRefreshBadges()
    })
}

function openOptionsTab(): void {
    void chrome.tabs.create({ url: chrome.runtime.getURL('options.html') })
}

function runMigrationThenRefreshBadges(): void {
    void migrateMappingsToSync()
        .then(() => syncLocalCopies())
        .then(() => refreshAllBadges())
        .catch(logIgnored('settings migration or badge refresh'))
}
