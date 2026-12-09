import { askGemini } from './gemini.js'

const instructions = `You are WORKHORSE, the execution agent. The MASTERMIND strategy below is your source of truth: preserve its intent, turn it into practical event operations, and keep the total of budgetBreakdown within the user's total budget. Schedule entries must use 24-hour HH:MM local times and fit the requested duration. Estimate meal servings for all guests.
Return a JSON object with exactly these fields:
{"schedule":[{"start":"HH:MM","end":"HH:MM","activity":"string","details":"string"}],"budgetBreakdown":[{"category":"string","amount":number,"estimate":"string"}],"tasks":[{"title":"string","priority":"High|Medium|Low","due":"string","description":"string"}],"foodEstimate":{"servings":number,"notes":"string"},"priorities":["string"]}`

export function createExecutionPlan(event, strategy, feedback = []) {
  return askGemini(instructions, { event, mastermindStrategy: strategy, auditorFeedback: feedback })
}
