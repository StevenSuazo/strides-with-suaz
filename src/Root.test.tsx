import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { createMemoryAuth } from './auth/memory'
import { Root } from './Root'

describe('Root', () => {
  it('goes into the demo from the sign-in form, and back out', async () => {
    const user = userEvent.setup()
    render(<Root auth={createMemoryAuth()} />)

    await user.click(
      await screen.findByRole('button', { name: 'Try the demo' }),
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      "Demo mode: changes aren't saved",
    )
    expect(screen.queryByLabelText('Email')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Exit demo' }))
    expect(await screen.findByLabelText('Email')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
