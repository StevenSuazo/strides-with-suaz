import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { usePlanSettings } from '../plan/usePlanSettings'
import { PlanGate } from '../screens/PlanGate'
import { StorageProvider } from '../storage/StorageProvider'
import { buildDemoData } from './data'
import { createDemoStorage } from './storage'

const TODAY = '2026-12-04'

describe('createDemoStorage', () => {
  it('returns the sample plan setup right away', async () => {
    const storage = await createDemoStorage(TODAY)
    expect(await storage.getPlanSetup()).toEqual(buildDemoData(TODAY).setup)
  })

  it('returns the sample runs, sorted by date then id', async () => {
    const storage = await createDemoStorage(TODAY)
    const { runs } = buildDemoData(TODAY)
    expect(await storage.getRuns()).toEqual(
      [...runs].sort((a, b) => a.date.localeCompare(b.date)),
    )
  })

  it('starts with no week results, gate state or check-ins', async () => {
    const storage = await createDemoStorage(TODAY)
    expect(await storage.getWeekResults()).toEqual([])
    expect(await storage.getGateState()).toBeUndefined()
    expect(await storage.getCheckIns()).toEqual([])
  })

  it('gives each call its own store', async () => {
    const first = await createDemoStorage(TODAY)
    await first.deleteRun((await first.getRuns())[0].id)
    const second = await createDemoStorage(TODAY)
    expect(await second.getRuns()).toHaveLength(
      buildDemoData(TODAY).runs.length,
    )
  })

  it('lets PlanGate skip the setup form and show the app', async () => {
    const Plan = () => <p>{`The app: ${usePlanSettings().startDate}`}</p>
    const storage = await createDemoStorage(TODAY)
    render(
      <StorageProvider storage={storage}>
        <PlanGate today={TODAY}>
          <Plan />
        </PlanGate>
      </StorageProvider>,
    )
    expect(
      await screen.findByText(
        `The app: ${buildDemoData(TODAY).setup.startDate}`,
      ),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Set up your plan' }),
    ).not.toBeInTheDocument()
  })
})
