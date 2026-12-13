import { defineManifest } from '@crxjs/vite-plugin'

import pkg from './package.json' with { type: 'json' }

const WEB_PAGES = ['http://*/*', 'https://*/*']

const icons = {
    '16': 'icon-16.png',
    '32': 'icon-32.png',
    '48': 'icon-48.png',
    '128': 'icon-128.png',
}

export default defineManifest({
    action: {
        default_icon: icons,
        default_popup: 'index.html',
        default_title: 'FontMapper',
    },
    background: {
        service_worker: 'src/background/background.ts',
        type: 'module',
    },
    description:
        'Replace any website’s fonts with the fonts installed on your computer — per domain.',
    icons,
    manifest_version: 3,
    minimum_chrome_version: '103',
    name: 'FontMapper – Local Fonts for Any Website',
    optional_host_permissions: WEB_PAGES,
    options_page: 'options.html',
    permissions: ['activeTab', 'scripting', 'storage'],
    version: pkg.version,
    web_accessible_resources: [
        {
            matches: WEB_PAGES,
            resources: ['<dynamic_resource>'],
            use_dynamic_url: true,
        },
    ],
})
