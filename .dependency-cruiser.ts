import type { IConfiguration } from 'dependency-cruiser'

const config: IConfiguration = {
    extends: '@jubstaa/config/dist/dependency-cruiser.js',
    forbidden: [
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
