import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Hero } from './Hero'

describe('Hero', () => {
  it('shows brand-first masthead and submits date', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const onSubmit = vi.fn()
    render(
      <Hero value="1990-07-04" error={null} onChange={onChange} onSubmit={onSubmit} />,
    )
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('The Day I Was Born')
    await user.click(screen.getByRole('button', { name: /open your edition/i }))
    expect(onSubmit).toHaveBeenCalled()
  })
})
