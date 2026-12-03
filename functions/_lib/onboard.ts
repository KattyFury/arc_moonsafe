// First chat, V2: the model reads ONE answer into numbers, or asks for what is missing. Nothing is saved here: the app shows a
// confirm card (src/lib/onboard.ts), and the questions themselves are fixed text in the app.

import { readValues, QUESTIONS, type AnswerStep } from '../../src/lib/onboard'
import type { Meter } from './budget'
import { callModel, type Keys } from './llm'

const num = (description: string) => ({ type: 'number', description })
const bool = (description: string) => ({ type: 'boolean', description })

const FIELDS: Record<AnswerStep, { need: string; properties: Record<string, unknown> }> = {
  spending: { need: 'the monthly spending, without debt payments', properties: { spending: num('USD a month') } },
  debt: {
    need: 'the monthly debt payment (0 if they have no debt), and, if there is a debt, whether any is at 10% a year or more',
    properties: {
      debtPayment: num('USD paid on all debts a month; 0 = no debt'), highInterest: bool('any debt at 10% a year or more'), ratePct: num('the highest yearly rate, only if they said a number'),
      debtKind: { type: 'string', enum: ['credit_card', 'consumer_loan', 'payday_loan', 'crypto_margin', 'mortgage', 'car_loan', 'business_loan', 'family_no_interest', 'family_interest'], description: 'only if they named it' },
    },
  },
  income: {
    need: 'the average monthly income, whether it is steady, and how many people live on it',
    properties: {
      income: num('average USD a month, only if they gave the average'), incomeTotal: num('USD total over several months, if they gave a total or listed months (add them up)'), incomeMonths: num('how many months that total covers'),
      steady: bool('income is steady'), dependents: num('people who live on this income, not counting the user'),
    },
  },
  savings: { need: 'the rough value of any savings', properties: { cash: num('cash and bank money, USD'), gold: num('gold, USD'), stocks: num('stocks and funds, USD'), crypto: num('crypto and stablecoins, USD, not the MoonSafe vault') } },
}

export function isAnswerStep(v: unknown): v is AnswerStep {
  return v === 'spending' || v === 'debt' || v === 'income' || v === 'savings'
}

export async function handleOnboard(keys: Keys, meter: Meter, step: AnswerStep, messages: Array<{ role: string; content: string }>): Promise<Response> {
  const field = FIELDS[step]
  const system = `You are MoonSafe's agent. The app is asking the user this question: "${QUESTIONS[step]}"
Read ${field.need} from the user's reply and call the tool "answer". Use only what the user said; never guess or fill a missing value.
If something needed is missing, ask for it once in one short plain sentence instead of calling the tool; if they do not want to say, call the tool with what you have.
If they ask what a word means, explain it in at most 2 simple sentences, then ask again.
Money is in USD. If they give another currency, ask for the amount in USD.
Never tell them to buy or sell anything. Reply in the user's language.`
  const res = await callModel(keys, {
    messages: [{ role: 'system', content: system }, ...messages.slice(-6).map(m => ({ role: m.role, content: m.content }))],
    tools: [{ type: 'function', function: { name: 'answer', description: 'What the user answered', parameters: { type: 'object', properties: field.properties } } }],
    tool_choice: 'auto',
    max_completion_tokens: 300,
  }, meter)
  if (res instanceof Response) return res
  const msg = res.choices[0].message
  let raw: Record<string, unknown> = {}
  try { raw = JSON.parse(msg.tool_calls?.[0]?.function.arguments ?? '{}') as Record<string, unknown> } catch { /* asked again below */ }
  const values = msg.tool_calls?.length ? readValues(step, raw) : null
  const content = values ? 'Please check this, then press Confirm.' : msg.content?.trim() || `Sorry, I did not catch that. ${QUESTIONS[step]}`
  const headers = { 'Content-Type': 'application/json' }
  return new Response(JSON.stringify({ content, onboard: values ? { step, values } : null }), { headers })
}
