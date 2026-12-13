// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { FontAccessStatus } from './options.hooks'

import { FontAccessCard } from './font-access-card'

afterEach(cleanup)

const renderCard = (status: FontAccessStatus, onGrant = vi.fn()) => {
    render(
        <FontAccessCard
            errorMessage="Boom"
            familyCount={1}
            fontCount={3}
            status={status}
            onGrant={onGrant}
        />
    )

    return onGrant
}

describe('FontAccessCard', () => {
    it.each([
        ['unsupported', 'Browser not supported'],
        ['idle', 'One-time font access'],
        ['refresh-pending', 'Rescan your fonts'],
        ['granted', "You're all set"],
        ['denied', 'Permission not granted'],
    ] as const)('shows the %s panel', (status, heading) => {
        renderCard(status)
        expect(screen.getByRole('heading', { name: heading })).toBeTruthy()
    })

    it('uses the singular for one family and shows the error text', () => {
        renderCard('granted')
        expect(screen.getByText(/font family/)).toBeTruthy()
        expect(screen.getByText('Boom')).toBeTruthy()
    })

    it('asks for font access when the grant button is pressed', () => {
        const onGrant = renderCard('idle')

        fireEvent.click(
            screen.getByRole('button', { name: 'Grant font access' })
        )
        expect(onGrant).toHaveBeenCalledOnce()
    })

    it('shows only a hint while permissions are being checked', () => {
        renderCard('checking')
        expect(screen.getByText('Checking permissions…')).toBeTruthy()
    })
})
