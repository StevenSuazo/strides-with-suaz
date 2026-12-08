/**
 * DemoApp.tsx: the whole app running on sample data, with a demo banner on top.
 *
 * The same tree as main.tsx, minus sign-in: a fresh in-memory store holding
 * the sample plan and runs (createDemoStorage), PlanGate, then App. The More
 * tab gets the plan settings card but not the account card, since there is no
 * account to sign out of.
 *
 * - The store is built once per mount, so a brand-new DemoApp (a page refresh)
 *   starts back at the sample data and nothing is ever saved.
 * - `today` is read once at mount. Reading it on every render would rebuild
 *   the sample data after midnight and wipe what the person had done.
 * - The banner shows straight away, even while the store is loading.
 */
import { useEffect, useState } from 'react'
import App from '../App'
import type { IsoDate } from '../engine/types'
import { todayIso } from '../plan/today'
import { PlanGate } from '../screens/PlanGate'
import { PlanSettingsCard } from '../screens/PlanSettingsCard'
import { StorageProvider } from '../storage/StorageProvider'
import type { AppStorage } from '../storage/types'
import { DemoBanner } from './DemoBanner'
import { createDemoStorage } from './storage'

type Start =
  | { status: 'loading' }
  | { status: 'ready'; storage: AppStorage }
  | { status: 'error'; message: string }

export const DemoApp = ({
  onExit,
  today: todayProp = todayIso(),
}: {
  onExit: () => void
  today?: IsoDate
}) => {
  const [today] = useState(todayProp)
  const [start, setStart] = useState<Start>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    createDemoStorage(today).then(
      (storage) => {
        if (!cancelled) setStart({ status: 'ready', storage })
      },
      (error: unknown) => {
        if (!cancelled) {
          setStart({
            status: 'error',
            message: error instanceof Error ? error.message : String(error),
          })
        }
      },
    )
    return () => {
      cancelled = true
    }
  }, [today])

  return (
    <>
      <DemoBanner onExit={onExit} />
      {start.status === 'loading' && <p>Loading demo…</p>}
      {start.status === 'error' && (
        <p role="alert">{`Couldn't start the demo: ${start.message}`}</p>
      )}
      {start.status === 'ready' && (
        <StorageProvider storage={start.storage}>
          <PlanGate today={today}>
            <App today={today} account={<PlanSettingsCard />} />
          </PlanGate>
        </StorageProvider>
      )}
    </>
  )
}
