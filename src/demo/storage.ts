/**
 * storage.ts: demo-mode storage.
 *
 * createDemoStorage(today): a fresh in-memory store already holding the sample
 * plan and runs from buildDemoData(today). It is async because saving is: the
 * data goes in through the real save methods, so it is validated on the way in.
 * Nothing here touches real data. Week results, gate state and check-ins start
 * empty.
 */
import type { IsoDate } from '../engine/types'
import { createMemoryStorage } from '../storage/memory'
import type { AppStorage } from '../storage/types'
import { buildDemoData } from './data'

export const createDemoStorage = async (
  today: IsoDate,
): Promise<AppStorage> => {
  const { setup, runs } = buildDemoData(today)
  const storage = createMemoryStorage()
  await storage.savePlanSetup(setup)
  for (const run of runs) await storage.saveRun(run)
  return storage
}
