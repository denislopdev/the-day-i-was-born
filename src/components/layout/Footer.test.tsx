import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Footer } from './Footer'

describe('Footer', () => {
  it('does not invent a donation URL', () => {
    render(<Footer />)
    expect(screen.getByText(/donation link not configured/i)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /support this project/i })).toBeNull()
  })
})
