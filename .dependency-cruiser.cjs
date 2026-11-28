module.exports = {
    extends: '@jubstaa/config/dependency-cruiser',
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
