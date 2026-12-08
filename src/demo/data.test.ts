import { describe, expect, it } from 'vitest'
import { weekIndexForDate } from '../engine/dates'
import { totalWeeksBetween } from '../plan/settings'
import { checkPlanSetup, checkRun } from '../storage/validate'
import { buildDemoData } from './data'

const TODAYS = [
  '2026-12-04', // a Friday
  '2026-11-30', // a Monday
  '2026-12-06', // a Sunday
  '2027-03-14', // the daylight-saving change
  '2028-02-29', // a leap day
  '2030-01-01',
]

describe('buildDemoData', () => {
  it.each(TODAYS)('gives a setup that checkPlanSetup accepts (%s)', (today) => {
    const { setup } = buildDemoData(today)
    expect(() => checkPlanSetup(setup)).not.toThrow()
  })

  it.each(TODAYS)('gives runs that all pass checkRun (%s)', (today) => {
    const { runs } = buildDemoData(today)
    expect(runs.length).toBeGreaterThan(0)
    for (const run of runs) expect(() => checkRun(run)).not.toThrow()
  })

  it.each(TODAYS)(
    'keeps every run inside the plan weeks and not in the future (%s)',
    (today) => {
      const { setup, runs } = buildDemoData(today)
      const totalWeeks = totalWeeksBetween(setup.startDate, setup.raceDate)
      for (const run of runs) {
        const week = weekIndexForDate(run.date, setup.startDate)
        expect(week).toBeGreaterThanOrEqual(1)
        expect(week).toBeLessThanOrEqual(totalWeeks)
        expect(run.date <= today).toBe(true)
      }
    },
  )

  it.each(TODAYS)('always puts today in week 5 of 19 (%s)', (today) => {
    const { setup } = buildDemoData(today)
    expect(weekIndexForDate(today, setup.startDate)).toBe(5)
    expect(totalWeeksBetween(setup.startDate, setup.raceDate)).toBe(19)
  })

  it.each(TODAYS)('gives every run a different id (%s)', (today) => {
    const { runs } = buildDemoData(today)
    expect(new Set(runs.map((run) => run.id)).size).toBe(runs.length)
  })

  it('has the full four weeks of history on a Monday, plus that day', () => {
    // 4 weeks x 3 runs, and today's Monday easy run
    expect(buildDemoData('2026-11-30').runs).toHaveLength(13)
  })

  it('is pure: the same day gives the same data', () => {
    expect(buildDemoData('2026-12-04')).toEqual(buildDemoData('2026-12-04'))
  })
})
