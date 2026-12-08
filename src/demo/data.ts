/**
 * data.ts: sample data for demo mode.
 *
 * buildDemoData(today) returns a plan setup and a list of runs, all dated
 * relative to `today`, so the demo always looks mid-plan and never goes stale.
 *
 * - The plan starts on the Monday four weeks before this week's Monday, so
 *   today always falls in week 5 of a 19-week plan.
 * - Runs cover weeks 1 to 4, plus whatever days of week 5 have already
 *   happened (today included). No run is ever dated in the future.
 * - Pure: no clock, no randomness. The same `today` gives the same data.
 */
import type { IsoDate, PlanSetup, Run } from '../engine/types'
import { addDays, mondayOnOrBefore } from '../plan/planSetup'

const WEEKS_AGO = 4
const TOTAL_WEEKS = 19

type Template = {
  day: number // 0 = Monday ... 6 = Sunday
  miles: number
  source: Run['source']
  detailed?: boolean // adds duration, heart rate, cadence and effort
}

// Mon easy, Wed easy, Sun long. Week 4 is a lighter recovery week, and week 5
// is the week in progress.
const WEEKS: Template[][] = [
  [
    { day: 0, miles: 2, source: 'in_app' },
    { day: 2, miles: 2.5, source: 'in_app' },
    { day: 6, miles: 4, source: 'in_app' },
  ],
  [
    { day: 0, miles: 2.2, source: 'strava', detailed: true },
    { day: 2, miles: 2.8, source: 'strava', detailed: true },
    { day: 6, miles: 4.5, source: 'strava', detailed: true },
  ],
  [
    { day: 0, miles: 2.4, source: 'strava', detailed: true },
    { day: 2, miles: 3, source: 'in_app' },
    { day: 6, miles: 5, source: 'strava', detailed: true },
  ],
  [
    { day: 0, miles: 2, source: 'in_app' },
    { day: 2, miles: 2.6, source: 'strava', detailed: true },
    { day: 6, miles: 4.2, source: 'strava', detailed: true },
  ],
  [
    { day: 0, miles: 2.5, source: 'strava', detailed: true },
    { day: 2, miles: 3.2, source: 'strava', detailed: true },
    { day: 6, miles: 5.5, source: 'strava', detailed: true },
  ],
]

const SECONDS_PER_MILE = 630 // an easy 10:30 pace

const toRun = (date: IsoDate, template: Template): Run => {
  const run: Run = {
    id: `demo-${date}`,
    date,
    miles: template.miles,
    source: template.source,
  }
  if (!template.detailed) return run
  return {
    ...run,
    durationSeconds: Math.round(template.miles * SECONDS_PER_MILE),
    avgHeartRate: 148,
    maxHeartRate: 165,
    cadence: 168,
    effort: 4,
  }
}

export const buildDemoData = (
  today: IsoDate,
): { setup: PlanSetup; runs: Run[] } => {
  const startDate = addDays(mondayOnOrBefore(today), -WEEKS_AGO * 7)
  const setup: PlanSetup = {
    startDate,
    raceDate: addDays(startDate, TOTAL_WEEKS * 7 - 1), // the Sunday of week 19
    startMiles: 8.5,
    peakMiles: 22,
    startLongRunMiles: 4,
  }

  const runs = WEEKS.flatMap((week, weekNumber) =>
    week.map((template) =>
      toRun(addDays(startDate, weekNumber * 7 + template.day), template),
    ),
  ).filter((run) => run.date <= today)

  return { setup, runs }
}
