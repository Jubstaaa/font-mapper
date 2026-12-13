import { afterEach, describe, expect, it, vi } from 'vitest'

import { logIgnored } from './ignore-error'

afterEach(() => {
    vi.restoreAllMocks()
})

describe('logIgnored', () => {
    it('logs the context and the error without throwing', () => {
        const warn = vi
            .spyOn(console, 'warn')
            .mockImplementation(() => undefined)
        const error = new Error('boom')

        expect(() => {
            logIgnored('badge refresh')(error)
        }).not.toThrow()
        expect(warn).toHaveBeenCalledWith(
            'FontMapper: ignored badge refresh',
            error
        )
    })
})
