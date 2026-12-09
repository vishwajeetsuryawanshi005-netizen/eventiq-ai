import assert from 'node:assert/strict'
import test from 'node:test'
import { findPlanIssues } from './eventRoutes.js'

const event = { budget: 10000, guests: 20, duration: 4 }
const strategy = {
  schedule: [{ start: '10:00', end: '11:00', activity: 'Welcome' }],
  budgetAllocation: [{ amount: 9000 }],
}
const execution = {
  schedule: [{ start: '10:00', end: '11:00', activity: 'Welcome' }],
  budgetBreakdown: [{ amount: 9000 }],
  tasks: [{ title: 'Book venue' }],
  foodEstimate: { servings: 20 },
}

test('accepts a plan within budget, event duration, and guest count', () => {
  assert.deepEqual(findPlanIssues(event, strategy, execution), [])
})

test('detects an over-budget plan and too few food servings', () => {
  const issues = findPlanIssues(event, strategy, {
    ...execution,
    budgetBreakdown: [{ amount: 12000 }],
    foodEstimate: { servings: 12 },
  })

  assert.ok(issues.some((issue) => issue.includes('budget totals 12000.00')))
  assert.ok(issues.some((issue) => issue.includes('below 20 guests')))
})

test('detects overlapping activities in either agent schedule', () => {
  const issues = findPlanIssues(event, strategy, {
    ...execution,
    schedule: [
      { start: '10:00', end: '12:00', activity: 'Welcome' },
      { start: '11:30', end: '12:30', activity: 'Lunch' },
    ],
  })

  assert.ok(issues.some((issue) => issue.includes('schedule conflict')))
})

test('detects a missing execution schedule and checklist', () => {
  const issues = findPlanIssues(event, strategy, {
    ...execution,
    schedule: [],
    tasks: [],
  })

  assert.ok(issues.some((issue) => issue.includes('schedule has no activities')))
  assert.ok(issues.some((issue) => issue.includes('checklist is missing')))
})
