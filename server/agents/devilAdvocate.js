import { askGemini } from './gemini.js'

const instructions = `You are DEVIL'S ADVOCATE, the event-plan auditor. Review both agents' outputs against the original request. Check the budget, chronological event schedule and duration, missing tasks, food quantity versus guest count, and relevant risks. Do not approve a deterministic issue included in the validation findings. Give actionable feedback that names the responsible agent (MASTERMIND or WORKHORSE).
Return a JSON object with exactly these fields:
{"approved":boolean,"findings":["string"],"corrections":["string"],"feedbackFor":"MASTERMIND|WORKHORSE|BOTH|NONE","risks":["string"]}`

export function auditPlan(event, strategy, execution, validationFindings) {
  return askGemini(instructions, { event, mastermindStrategy: strategy, executionPlan: execution, validationFindings })
}
