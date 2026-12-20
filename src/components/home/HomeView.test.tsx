import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { HomeView } from './HomeView'

describe('HomeView', () => {
  it('shows the title and does not search until the form is submitted', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(
      <HomeView
        placeQuery=""
        onPlaceQuery={() => undefined}
        onPlaceSelect={() => undefined}
        onSubmit={onSubmit}
        onSurprise={() => undefined}
      />,
    )
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('The Day I Was Born')
    expect(screen.queryByText(/around the world/i)).toBeNull()
    await user.type(screen.getByLabelText('Day'), '15')
    await user.selectOptions(screen.getByLabelText('Month'), '9')
    await user.type(screen.getByLabelText('Year'), '1980')
    expect(onSubmit).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: /take me back/i }))
    expect(onSubmit).toHaveBeenCalledWith('1980-09-15')
  })

  it('rejects a non-leap 29 February', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(
      <HomeView
        placeQuery=""
        onPlaceQuery={() => undefined}
        onPlaceSelect={() => undefined}
        onSubmit={onSubmit}
        onSurprise={() => undefined}
      />,
    )
    await user.type(screen.getByLabelText('Day'), '29')
    await user.selectOptions(screen.getByLabelText('Month'), '2')
    await user.type(screen.getByLabelText('Year'), '1981')
    await user.click(screen.getByRole('button', { name: /take me back/i }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent(/leap year/i)
  })
})
