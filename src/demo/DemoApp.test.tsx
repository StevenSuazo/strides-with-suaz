import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DemoApp } from './DemoApp'

const TODAY = '2026-12-04' // a Friday, in week 5 of the sample plan

const goTo = (name: string) =>
  fireEvent.click(screen.getByRole('button', { name }))

// The tab bar appears once the plan has loaded; Home is open to start.
const openTab = async (name: string) => {
  await screen.findByRole('navigation', { name: 'Main' })
  goTo(name)
}

const renderDemo = (onExit: () => void = () => {}) =>
  render(<DemoApp today={TODAY} onExit={onExit} />)

describe('DemoApp', () => {
  it('shows the demo banner, and the app on the sample plan', async () => {
    renderDemo()
    expect(screen.getByRole('status')).toHaveTextContent(
      "Demo mode: changes aren't saved",
    )
    expect(await screen.findByText('Week 5 of 19')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Set up your plan' }),
    ).not.toBeInTheDocument()
  })

  it('shows a run that gets logged', async () => {
    const user = userEvent.setup()
    renderDemo()
    await openTab('Log')
    await user.type(screen.getByLabelText('Miles'), '3.1')
    await user.click(screen.getByRole('button', { name: 'Log run' }))
    expect(await screen.findByText(/Fri, Dec 4: 3.1 miles/)).toBeInTheDocument()
  })

  it('starts a brand-new wrapper back at the sample data', async () => {
    const user = userEvent.setup()
    const first = renderDemo()
    await openTab('Log')
    await user.type(screen.getByLabelText('Miles'), '3.1')
    await user.click(screen.getByRole('button', { name: 'Log run' }))
    await screen.findByText(/Fri, Dec 4: 3.1 miles/)
    first.unmount()

    renderDemo()
    await openTab('Log')
    expect(await screen.findByText(/Wed, Dec 2: 3.2 miles/)).toBeInTheDocument()
    expect(screen.queryByText(/Fri, Dec 4: 3.1 miles/)).not.toBeInTheDocument()
  })

  it('calls onExit from the banner', async () => {
    const onExit = vi.fn()
    renderDemo(onExit)
    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: 'Exit demo' }))
    expect(onExit).toHaveBeenCalledTimes(1)
  })

  it('has plan settings on More, but no account card or Sign out', async () => {
    renderDemo()
    await openTab('More')
    expect(
      await screen.findByRole('heading', { name: 'Plan settings' }),
    ).toBeInTheDocument()
    expect(screen.queryByText(/Signed in as/)).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Sign out' }),
    ).not.toBeInTheDocument()
  })
})
