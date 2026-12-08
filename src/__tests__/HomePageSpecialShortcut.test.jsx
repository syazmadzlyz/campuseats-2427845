import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import HomePage from '../pages/HomePage.jsx'

vi.mock('../hooks/useVendors.js', () => ({
  useVendors: () => ({
    vendors: [
      {
        id: 'masakan-panas',
        name: 'Masakan Panas',
        location: 'Cafeteria Mahallah Ali',
        openHours: '8:00 am - 9:00 pm',
        isOpen: true,
      },
    ],
    loading: false,
    error: null,
    reload: vi.fn(),
  }),
}))

vi.mock('../hooks/useSpecials.js', () => ({
  useSpecials: () => [
    {
      vendor: { id: 'masakan-panas', name: 'Masakan Panas' },
      item: {
        id: 'item-1',
        name: 'Nasi Goreng Kampung',
        description: 'With ikan bilis and egg',
        price: 7.5,
        special: true,
        specialEndsAt: new Date(Date.now() + 3600_000),
      },
    },
  ],
}))

vi.mock('../hooks/useAuth.js', () => ({
  useAuth: () => ({
    user: { displayName: 'Alif' },
    loading: false,
  }),
}))

describe('HomePage Today’s special manifest shortcut', () => {
  it('shows vendors before specials by default', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <HomePage />
      </MemoryRouter>
    )

    const headings = screen.getAllByRole('heading', { level: 2 })
    expect(headings.map((h) => h.textContent)).toEqual([
      'Choose a vendor',
      "Today's specials",
    ])
  })

  it('promotes Today’s specials to the top when opened via /?view=special', () => {
    render(
      <MemoryRouter initialEntries={['/?view=special']}>
        <HomePage />
      </MemoryRouter>
    )

    const headings = screen.getAllByRole('heading', { level: 2 })
    expect(headings.map((h) => h.textContent)).toEqual([
      "Today's specials",
      'Choose a vendor',
    ])
    expect(screen.getByText('Nasi Goreng Kampung')).toBeInTheDocument()
  })
})
