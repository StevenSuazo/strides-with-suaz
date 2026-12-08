import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DemoBanner } from './DemoBanner'

describe('DemoBanner', () => {
  it("shows that changes aren't saved", () => {
    render(<DemoBanner onExit={() => {}} />)
    expect(
      screen.getByText("Demo mode: changes aren't saved"),
    ).toBeInTheDocument()
  })

  it('calls onExit when Exit demo is clicked', async () => {
    const onExit = vi.fn()
    render(<DemoBanner onExit={onExit} />)
    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: 'Exit demo' }))
    expect(onExit).toHaveBeenCalledTimes(1)
  })
})
