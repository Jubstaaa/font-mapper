import type { IConfiguration } from 'dependency-cruiser'

const config: IConfiguration = {
    extends: '@jubstaa/config/dependency-cruiser',
    forbidden: [
        {
            from: {
                path: '^src/(popup|options|background)/',
                pathNot: '^src/background/site-access[.]ts$',
            },
            name: 'surfaces-do-not-import-content',
            severity: 'error',
            to: { path: '^src/content/' },
        },
        {
            from: { path: '^src/lib/', pathNot: '[.](?:test|spec)[.]tsx?$' },
            name: 'lib-does-not-import-surfaces',
            severity: 'error',
            to: { path: '^src/(popup|options|background|content)/' },
        },
        {
            from: {
                path: '^(src|app|lib)/',
                pathNot: ['[.](?:test|spec)[.]tsx?$', '^src/test/'],
            },
            name: 'not-to-dev-dep',
            severity: 'error',
            to: {
                dependencyTypes: ['npm-dev'],
                dependencyTypesNot: ['type-only'],
                pathNot: ['node_modules/@types/'],
            },
        },
    ],
}

export default config
