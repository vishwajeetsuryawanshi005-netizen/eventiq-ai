import { Router } from 'express'
import { auditPlan } from '../agents/devilAdvocate.js'
import { createStrategy } from '../agents/mastermind.js'
import { createExecutionPlan } from '../agents/workhorse.js'

const router = Router()
const priorities = new Set(['High', 'Medium', 'Low'])

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function validateEvent(event) {
  const errors = []
  if (!isObject(event)) return ['Event details are required.']
  if (typeof event.eventType !== 'string' || !event.eventType.trim() || event.eventType.length > 80) errors.push('Enter an event type (up to 80 characters).')
  if (typeof event.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(event.date)) {
    errors.push('Enter a valid event date.')
  } else {
    const parsedDate = new Date(`${event.date}T00:00:00Z`)
    if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== event.date) {
      errors.push('Enter a valid event date.')
    } else if (event.date < new Date().toISOString().slice(0, 10)) {
      errors.push('Event date cannot be in the past.')
    }
  }
  if (!Number.isInteger(Number(event.guests)) || Number(event.guests) < 1) errors.push('Guests must be a positive whole number.')
  if (!Number.isFinite(Number(event.budget)) || Number(event.budget) <= 0) errors.push('Budget must be greater than zero.')
  if (typeof event.location !== 'string' || !event.location.trim() || event.location.length > 120) errors.push('Enter an event location (up to 120 characters).')
  if (!Number.isInteger(Number(event.duration)) || Number(event.duration) < 1 || Number(event.duration) > 24) errors.push('Duration must be a whole number between 1 and 24 hours.')
  if (event.foodPreferences !== undefined && (typeof event.foodPreferences !== 'string' || event.foodPreferences.length > 500)) errors.push('Food preferences must be 500 characters or fewer.')
  if (event.requirements !== undefined && (typeof event.requirements !== 'string' || event.requirements.length > 800)) errors.push('Additional requirements must be 800 characters or fewer.')
  if (event.venueStyle !== undefined && (typeof event.venueStyle !== 'string' || event.venueStyle.length > 120)) errors.push('Venue inspiration must be 120 characters or fewer.')
  return errors
}

function validateStrategy(strategy) {
  if (!isObject(strategy) || typeof strategy.overview !== 'string' ||
      !Array.isArray(strategy.schedule) || !Array.isArray(strategy.budgetAllocation) ||
      typeof strategy.foodPlan !== 'string' || !isObject(strategy.decoration) ||
      !Array.isArray(strategy.keyRequirements)) {
    throw new Error('Mastermind returned an incomplete plan. Please try again.')
  }
  for (const item of strategy.budgetAllocation) {
    if (!isObject(item) || !Number.isFinite(item.amount) || item.amount < 0) {
      throw new Error('Mastermind returned an invalid budget allocation. Please try again.')
    }
  }
  for (const item of strategy.schedule) {
    if (!isObject(item) || typeof item.activity !== 'string' ||
        typeof item.start !== 'string' || typeof item.end !== 'string') {
      throw new Error('Mastermind returned an invalid schedule item. Please try again.')
    }
  }
  if (!isObject(strategy.decoration) || !Array.isArray(strategy.decoration.colors) ||
      !strategy.decoration.colors.every((color) => typeof color === 'string') ||
      !Array.isArray(strategy.decoration.materials) ||
      !strategy.decoration.materials.every((material) => typeof material === 'string')) {
    throw new Error('Mastermind returned invalid decoration suggestions. Please try again.')
  }
}

function validateExecution(execution) {
  if (!isObject(execution) || !Array.isArray(execution.schedule) ||
      !Array.isArray(execution.budgetBreakdown) || !Array.isArray(execution.tasks) ||
      !isObject(execution.foodEstimate) || !Array.isArray(execution.priorities)) {
    throw new Error('Workhorse returned an incomplete plan. Please try again.')
  }
  for (const item of execution.budgetBreakdown) {
    if (!isObject(item) || typeof item.category !== 'string' ||
        !Number.isFinite(item.amount) || item.amount < 0 || typeof item.estimate !== 'string') {
      throw new Error('Workhorse returned an invalid budget item. Please try again.')
    }
  }
  for (const task of execution.tasks) {
    if (!isObject(task) || typeof task.title !== 'string' || !priorities.has(task.priority) ||
        typeof task.due !== 'string' || typeof task.description !== 'string') {
      throw new Error('Workhorse returned an invalid checklist task. Please try again.')
    }
  }
  for (const item of execution.schedule) {
    if (!isObject(item) || typeof item.activity !== 'string' ||
        typeof item.start !== 'string' || typeof item.end !== 'string') {
      throw new Error('Workhorse returned an invalid schedule item. Please try again.')
    }
  }
  if (!Number.isFinite(Number(execution.foodEstimate.servings)) || Number(execution.foodEstimate.servings) < 0) {
    throw new Error('Workhorse returned an invalid food estimate. Please try again.')
  }
  if (typeof execution.foodEstimate.notes !== 'string' ||
      !execution.priorities.every((priority) => typeof priority === 'string')) {
    throw new Error('Workhorse returned invalid planning notes. Please try again.')
  }
}

function validateAgentOutputs(strategy, execution) {
  validateStrategy(strategy)
  validateExecution(execution)
}

function validateAudit(audit) {
  if (!isObject(audit) || typeof audit.approved !== 'boolean' ||
      !Array.isArray(audit.findings) || !Array.isArray(audit.corrections) ||
      !Array.isArray(audit.risks) || !audit.findings.every((item) => typeof item === 'string') ||
      !audit.corrections.every((item) => typeof item === 'string') ||
      !audit.risks.every((item) => typeof item === 'string') ||
      !['MASTERMIND', 'WORKHORSE', 'BOTH', 'NONE'].includes(audit.feedbackFor)) {
    throw new Error("Devil's Advocate returned an incomplete audit. Please try again.")
  }
}

function minutes(value) {
  if (value === '24:00') return 24 * 60
  if (typeof value !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return null
  const [hours, mins] = value.split(':').map(Number)
  return hours * 60 + mins
}

function findScheduleIssues(agent, schedule, event) {
  if (!schedule.length) return [`${agent}: schedule has no activities.`]
  const parsed = schedule.map((item) => ({
    item,
    start: minutes(item.start),
    end: minutes(item.end),
  }))
  if (parsed.some(({ start, end }) => start === null || end === null || end <= start)) {
    return [`${agent}: schedule times must be valid 24-hour HH:MM ranges with an end after the start.`]
  }

  const issues = []
  const sorted = [...parsed].sort((a, b) => a.start - b.start)
  const durationMinutes = Number(event.duration) * 60
  if (sorted[sorted.length - 1].end - sorted[0].start > durationMinutes) {
    issues.push(`${agent}: schedule exceeds the requested ${event.duration}-hour event duration.`)
  }
  for (let index = 1; index < sorted.length; index += 1) {
    if (sorted[index].start < sorted[index - 1].end) {
      issues.push(`${agent}: schedule conflict between "${sorted[index - 1].item.activity}" and "${sorted[index].item.activity}".`)
      break
    }
  }
  return issues
}

export function findPlanIssues(event, strategy, execution) {
  const issues = []
  const total = Number(event.budget)
  const budgetSum = execution.budgetBreakdown.reduce((sum, item) => sum + item.amount, 0)
  if (!execution.budgetBreakdown.length) issues.push('WORKHORSE: budget breakdown is missing.')
  if (budgetSum > total) issues.push(`WORKHORSE: budget totals ${budgetSum.toFixed(2)}, exceeding the ${total.toFixed(2)} total budget.`)
  if (Number(execution.foodEstimate.servings) < Number(event.guests)) {
    issues.push(`WORKHORSE: food estimate (${execution.foodEstimate.servings} servings) is below ${event.guests} guests.`)
  }
  if (!execution.tasks.length) issues.push('WORKHORSE: preparation checklist is missing.')
  issues.push(...findScheduleIssues('MASTERMIND', strategy.schedule, event))
  issues.push(...findScheduleIssues('WORKHORSE', execution.schedule, event))
  const strategyBudget = strategy.budgetAllocation.reduce((sum, item) => sum + item.amount, 0)
  if (!strategy.budgetAllocation.length) issues.push('MASTERMIND: initial budget allocation is missing.')
  if (strategyBudget > total) issues.push(`MASTERMIND: initial allocation totals ${strategyBudget.toFixed(2)}, above the ${total.toFixed(2)} budget.`)
  return issues
}

function demoPlan(event) {
  const budget = Number(event.budget)
  const count = Number(event.guests)
  const duration = Number(event.duration)
  const startHour = duration > 14 ? 0 : 10
  const blocks = Math.min(5, duration)
  const activities = ['Guest arrival & welcome', 'Opening and event activities', 'Food & refreshments', 'Closing and thank-you']
  const schedule = Array.from({ length: blocks }, (_, index) => {
    const start = startHour + Math.floor((duration * index) / blocks)
    const end = startHour + Math.floor((duration * (index + 1)) / blocks)
    return {
      start: `${String(start % 24).padStart(2, '0')}:00`,
      end: end === 24 ? '24:00' : `${String(end % 24).padStart(2, '0')}:00`,
      activity: activities[index] || 'Program and guest activities',
      details: `Plan this ${activities[index] || 'program'} for ${event.eventType} at ${event.location}.`,
    }
  })
  const budgetBreakdown = [
    { category: 'Venue & setup', amount: Math.round(budget * 0.25), estimate: 'Demo estimate; confirm local quotes.' },
    { category: 'Food & drinks', amount: Math.round(budget * 0.35), estimate: 'Demo estimate; adjust for dietary needs.' },
    { category: 'Decor & materials', amount: Math.round(budget * 0.15), estimate: 'Demo estimate; prioritize reusable items.' },
    { category: 'Activities & equipment', amount: Math.round(budget * 0.15), estimate: 'Demo estimate; choose one high-impact activity.' },
    { category: 'Contingency', amount: budget - Math.round(budget * 0.9), estimate: 'Keep available for unexpected costs.' },
  ]
  const strategy = {
    overview: `Demo strategy for a ${event.eventType} for ${count} guests in ${event.location}.${event.venueStyle ? ` Venue inspiration: ${event.venueStyle}.` : ''} This is a sample plan, not an AI-generated response.`,
    schedule,
    budgetAllocation: budgetBreakdown.map(({ category, amount }) => ({ category, amount, reason: 'Demo-mode planning estimate.' })),
    foodPlan: `${count} servings planned as a starting point. Preferences: ${event.foodPreferences || 'not specified'}.`,
    decoration: {
      theme: event.venueStyle || 'Warm modern gathering',
      colors: ['Navy', 'Lavender', 'Warm white'],
      materials: ['Reusable table accents', 'LED string lights', 'Simple signage'],
    },
    keyRequirements: [event.requirements || 'Confirm venue access and dietary needs.', 'Confirm supplier availability and guest count.'],
  }
  const execution = {
    schedule,
    budgetBreakdown,
    tasks: [
      { title: 'Confirm venue, access time, and event layout', priority: 'High', due: '2 weeks before', description: 'Check capacity, access, seating, and power.' },
      { title: 'Confirm food options and dietary requirements', priority: 'High', due: '1 week before', description: 'Use RSVP counts and the stated preferences.' },
      { title: 'Prepare decorations and activity materials', priority: 'Medium', due: '3 days before', description: 'Check materials against the plan and budget.' },
      { title: 'Reconfirm suppliers and final guest count', priority: 'High', due: '1 day before', description: 'Share arrival times and a contact number.' },
    ],
    foodEstimate: { servings: count, notes: 'Demo estimate assumes one serving per guest; add a locally appropriate buffer.' },
    priorities: ['Confirm venue and suppliers', 'Verify dietary needs', 'Keep contingency funds uncommitted'],
  }
  const audit = {
    approved: true,
    findings: ['Demo plan passed basic budget, duration, and serving-count checks.'],
    corrections: [],
    feedbackFor: 'NONE',
    risks: ['Demo estimates are generic; verify local pricing, venue rules, and weather.'],
  }
  return {
    mode: 'demo',
    approved: true,
    revisions: 0,
    strategy,
    execution,
    audit,
    validationFindings: [],
    timeline: [
      'MASTERMIND created a demo strategy from your event details.',
      'WORKHORSE converted it into a demo schedule, budget, and checklist.',
      "DEVIL'S ADVOCATE checked budget totals, schedule timing, and servings.",
    ],
  }
}

router.post('/plan', async (request, response, next) => {
  const { event, mode } = request.body || {}
  const errors = validateEvent(event)
  if (errors.length) return response.status(400).json({ error: errors.join(' ') })
  if (mode === 'demo') return response.json(demoPlan(event))
  if (!process.env.GEMINI_API_KEY) {
    return response.status(503).json({
      error: 'Gemini API key is not configured. Choose the clearly labelled Demo mode to try a sample plan.',
      demoAvailable: true,
    })
  }

  try {
    let strategy = await createStrategy(event)
    validateStrategy(strategy)
    let execution = await createExecutionPlan(event, strategy)
    validateExecution(execution)
    let validationFindings = findPlanIssues(event, strategy, execution)
    let audit = await auditPlan(event, strategy, execution, validationFindings)
    validateAudit(audit)
    let revisions = 0

    while ((!audit.approved || validationFindings.length > 0) && revisions < 2) {
      revisions += 1
      const feedback = [...new Set([...audit.corrections, ...audit.findings, ...validationFindings])]
      if (audit.feedbackFor === 'MASTERMIND' || audit.feedbackFor === 'BOTH' ||
          validationFindings.some((finding) => finding.startsWith('MASTERMIND:'))) {
        strategy = await createStrategy(event, feedback)
        validateStrategy(strategy)
      }
      execution = await createExecutionPlan(event, strategy, feedback)
      validateExecution(execution)
      validationFindings = findPlanIssues(event, strategy, execution)
      audit = await auditPlan(event, strategy, execution, validationFindings)
      validateAudit(audit)
    }

    return response.json({
      mode: 'gemini',
      approved: audit.approved && validationFindings.length === 0,
      revisions,
      strategy,
      execution,
      audit,
      validationFindings,
      timeline: [
        'MASTERMIND analyzed the event request and created the strategy.',
        'WORKHORSE received the strategy and built the operational plan.',
        "DEVIL'S ADVOCATE reviewed both plans and checked budget, timing, and food quantities.",
        ...(revisions ? [`WORKHORSE revised the plan ${revisions} time(s) using the auditor's feedback.`] : []),
        audit.approved && validationFindings.length === 0
          ? "DEVIL'S ADVOCATE approved the final plan."
          : 'The plan still has unresolved findings after the two-revision limit.',
      ],
    })
  } catch (error) {
    next(error)
  }
})

export default router
