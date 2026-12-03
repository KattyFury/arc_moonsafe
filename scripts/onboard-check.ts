// bun scripts/onboard-check.ts
// First chat (V2): order of the questions, month rule, saved items, the no-relock rule, and the server reading one answer (fake fetch).
import assert from 'node:assert/strict'
import { onboardStep, suggestMonths, readValues, toOps, interestNote } from '../src/lib/onboard'
import { applyOps, normalizeProfile } from '../src/lib/profile'
import { computeBalance } from '../src/lib/allocation'
import { EMPTY_PROFILE } from '../src/types'
import { handleOnboard } from '../functions/_lib/onboard'

let p = EMPTY_PROFILE
assert.equal(onboardStep(p), 'spending')
p = applyOps(p, toOps('spending', readValues('spending', { spending: 800 })!))
assert.equal(onboardStep(p), 'debt')
const debt = readValues('debt', { debtPayment: 200, ratePct: 22, highInterest: true })!
assert.match(interestNote(debt)!, /22% a year is high.*\$220 a year/)
p = applyOps(p, toOps('debt', debt))
assert.equal(onboardStep(p), 'income')
const income = readValues('income', { incomeTotal: 4800, incomeMonths: 6, steady: false, dependents: 0 })!
assert.equal(income.income, 800)
p = applyOps(p, toOps('income', income))
assert.equal(onboardStep(p), 'target')
p = applyOps(p, [{ op: 'update_profile', fields: { monthsRule: 'v2' } }])
assert.equal(onboardStep(p), 'savings')
p = applyOps(p, toOps('savings', readValues('savings', { cash: 500 })!))
assert.equal(onboardStep(p), null)
assert.deepEqual(normalizeProfile(JSON.parse(JSON.stringify(p))).monthsRule, 'v2')

assert.equal(suggestMonths({ incomeStable: true, dependents: 0 }), 3)
assert.equal(suggestMonths({ incomeStable: true, dependents: 1 }), 9)
assert.equal(suggestMonths({ incomeStable: false, dependents: 0 }), 9)
assert.equal(suggestMonths({ incomeStable: false, dependents: 2 }), 12)
assert.equal(suggestMonths({ incomeStable: null, dependents: null }), 6)

const balance = (profile: typeof p, vaultUsd: number) => computeBalance({ profile, vaultUsd, walletUsd: 0, cirBtcUsd: 0, vndPerUsd: 25000, prices: null })
assert.equal(balance(p, 0).fund.floorMonths, 9)
assert.equal(balance(p, 0).fund.floorUsd, 9000)
assert.equal(balance({ ...p, fundMonths: 3 }, 0).fund.floorUsd, 3000)

// A fund that was full once never locks buying again; without that, a short fund does.
const free = applyOps(EMPTY_PROFILE, [...toOps('spending', { spending: 100 }), ...toOps('debt', { debtPayment: 0 }), ...toOps('income', { income: 500, steady: true, dependents: 0 }), { op: 'update_profile', fields: { monthsRule: 'v2' } }])
assert.equal(balance(free, 100).lock.open, false)
assert.equal(balance({ ...free, fundWasFull: true }, 100).lock.open, true)
// A debt said to be under 10% is not priority; one at 10% or more is.
assert.equal(balance(applyOps(free, toOps('debt', { debtPayment: 50, highInterest: false })), 1000).debts.priorityCount, 0)
assert.equal(balance(applyOps(free, toOps('debt', { debtPayment: 50, highInterest: true })), 1000).debts.priorityCount, 1)

// The server: a tool call gives values, plain text is passed back as a question.
const realFetch = globalThis.fetch
let content: unknown[] = []
globalThis.fetch = (async () => new Response(JSON.stringify({ id: 'm', type: 'message', role: 'assistant', model: 'x', content, stop_reason: 'end_turn', stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } }), { status: 200, headers: { 'Content-Type': 'application/json' } })) as typeof fetch
try {
  content = [{ type: 'tool_use', id: 't', name: 'answer', input: { spending: 800 } }]
  let r = await (await handleOnboard({ claude: 'k', claudeModel: 'c' }, { tokens: 0 }, 'spending', [{ role: 'user', content: '800' }])).json() as { onboard: unknown; content: string }
  assert.deepEqual(r.onboard, { step: 'spending', values: { spending: 800 } })
  content = [{ type: 'text', text: 'How much in USD?' }]
  r = await (await handleOnboard({ claude: 'k', claudeModel: 'c' }, { tokens: 0 }, 'spending', [{ role: 'user', content: 'a lot' }])).json() as typeof r
  assert.equal(r.onboard, null)
  assert.equal(r.content, 'How much in USD?')
} finally { globalThis.fetch = realFetch }
console.log('onboard: all checks pass')
