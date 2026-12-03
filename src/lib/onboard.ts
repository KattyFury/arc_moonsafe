// First chat, V2 (CORE section 12): four questions in order, each answer confirmed on a card, then the fund target.
// Pure module (relative imports only): the model only reads the user's words; the math and the saved items are made here.

import type { Debt, DebtType, FinancialProfile } from '../types'
import { defaultRebalanceable, newId, type ProfileOp } from './profile'

export type OnboardStep = 'spending' | 'debt' | 'income' | 'target' | 'savings'
/** The steps the model reads an answer for (the target card has its own buttons). */
export type AnswerStep = Exclude<OnboardStep, 'target'>

export interface OnboardValues {
  spending?: number
  debtPayment?: number
  highInterest?: boolean
  ratePct?: number
  debtKind?: DebtType
  income?: number
  incomeTotal?: number
  incomeMonths?: number
  steady?: boolean
  dependents?: number
  cash?: number
  gold?: number
  stocks?: number
  crypto?: number
}

export const QUESTIONS: Record<AnswerStep, string> = {
  spending: '**1 of 4.** How much do you spend in a usual month? Don\'t count debt payments.',
  debt: '**2 of 4.** How much do you pay on debts each month? Is any debt at 10% a year or more?',
  income: '**3 of 4.** What do you earn in an average month? Is it steady, and does anyone live on your income?',
  savings: '**4 of 4.** Any other savings: cash, gold, stocks, crypto? A rough number is fine, or skip.',
}

export const MONTH_CHOICES = [3, 6, 9, 12] as const

/** What the next question is; null once the first chat is done. */
export function onboardStep(p: FinancialProfile | null): OnboardStep | null {
  if (!p?.expenses.length) return 'spending'
  if (!p.debtsComplete) return 'debt'
  if (!p.incomes.length) return 'income'
  if (p.monthsRule !== 'v2') return 'target'
  return p.savingsAsked ? null : 'savings'
}

/** 3 steady and nobody relies on it; 9 not steady or someone does; 12 both; 6 when not known. */
export function suggestMonths(p: { incomeStable: boolean | null; dependents: number | null }): number {
  const irregular = p.incomeStable === false, relied = (p.dependents ?? 0) > 0
  if (irregular && relied) return 12
  if (irregular || relied) return 9
  return p.incomeStable === true && p.dependents === 0 ? 3 : 6
}

export function monthsReason(p: { incomeStable: boolean | null; dependents: number | null }): string {
  const irregular = p.incomeStable === false, relied = (p.dependents ?? 0) > 0
  if (irregular && relied) return 'your income is not steady and people live on it'
  if (irregular) return 'your income is not steady'
  if (relied) return 'people live on your income'
  return suggestMonths(p) === 3 ? 'your income is steady and nobody lives on it' : 'it is a common middle choice'
}

const usd = (n: number) => `$${new Intl.NumberFormat('en-US', { maximumFractionDigits: n >= 100 ? 0 : 2 }).format(n)}`
const amount = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v < 1e12

/** Only what is well formed, with the average worked out here when a total and a number of months were given. */
export function readValues(step: AnswerStep, raw: Record<string, unknown>): OnboardValues | null {
  const n = (k: string) => amount(raw[k]) ? raw[k] as number : undefined
  if (step === 'spending') return n('spending') ? { spending: n('spending') } : null
  if (step === 'debt') {
    const pay = n('debtPayment')
    if (pay === undefined) return null
    const kinds: DebtType[] = ['credit_card', 'consumer_loan', 'payday_loan', 'crypto_margin', 'mortgage', 'car_loan', 'business_loan', 'family_no_interest', 'family_interest']
    const rate = n('ratePct')
    return {
      debtPayment: pay,
      ...(rate !== undefined && rate <= 1000 ? { ratePct: rate } : {}),
      ...(typeof raw.highInterest === 'boolean' ? { highInterest: raw.highInterest } : {}),
      ...(kinds.includes(raw.debtKind as DebtType) ? { debtKind: raw.debtKind as DebtType } : {}),
    }
  }
  if (step === 'income') {
    const total = n('incomeTotal'), months = n('incomeMonths')
    const worked = total && months && months >= 1 && months <= 120 ? Math.round(total / months * 100) / 100 : undefined
    const income = worked ?? n('income')
    if (!income) return null
    const deps = n('dependents')
    return {
      income,
      ...(worked ? { incomeTotal: total, incomeMonths: months } : {}),
      ...(typeof raw.steady === 'boolean' ? { steady: raw.steady } : {}),
      ...(deps !== undefined && deps <= 20 ? { dependents: Math.round(deps) } : {}),
    }
  }
  const out: OnboardValues = {}
  for (const k of ['cash', 'gold', 'stocks', 'crypto'] as const) if (n(k)) out[k] = n(k)
  return Object.keys(out).length ? out : null
}

const SAVINGS = [['cash', 'Cash', 'cash'], ['gold', 'Gold', 'gold_physical'], ['stocks', 'Stocks', 'fund_bond'], ['crypto', 'Crypto', 'crypto']] as const

/** The rows of the confirm card. */
export function confirmRows(step: AnswerStep, v: OnboardValues): Array<[string, string]> {
  if (step === 'spending') return [['Spending a month', usd(v.spending!)]]
  if (step === 'debt') {
    const rows: Array<[string, string]> = [['Debt payments a month', usd(v.debtPayment!)]]
    if (v.debtPayment) rows.push(['Interest', v.ratePct !== undefined ? `${v.ratePct}% a year` : v.highInterest === true ? '10% a year or more' : v.highInterest === false ? 'under 10% a year' : 'not told'])
    return rows
  }
  if (step === 'income') {
    return [
      ['Average income a month', v.incomeMonths ? `${usd(v.income!)} (${usd(v.incomeTotal!)} ÷ ${v.incomeMonths})` : usd(v.income!)],
      ['Steady', v.steady === undefined ? 'not told' : v.steady ? 'Yes' : 'No'],
      ['People relying on you', v.dependents === undefined ? 'not told' : String(v.dependents)],
    ]
  }
  return SAVINGS.flatMap(([k, label]) => v[k] ? [[label, usd(v[k]!)] as [string, string]] : [])
}

/** What a confirmed card saves. */
export function toOps(step: AnswerStep, v: OnboardValues, now = Date.now()): ProfileOp[] {
  if (step === 'spending') return [{ op: 'set_expense', expense: { id: newId('e'), name: 'Monthly spending', monthly: v.spending!, currency: 'USDC', kind: 'fixed', updatedAt: now } }]
  if (step === 'debt') {
    const done: ProfileOp = { op: 'update_profile', fields: { debtsComplete: true } }
    if (!v.debtPayment) return [done]
    // The balance is not asked (0 = not told); the kind is kept only when the user named it.
    const debt: Debt = {
      id: newId('d'), name: 'Debt', type: v.debtKind ?? 'unknown', balance: 0, currency: 'USDC', monthlyPayment: v.debtPayment, updatedAt: now,
      ratePct: v.ratePct ?? (v.highInterest === true ? 10 : null),
      ...(v.ratePct === undefined && v.highInterest === false ? { lowRate: true } : {}),
    }
    return [{ op: 'add_debt', debt }, done]
  }
  if (step === 'income') {
    return [
      { op: 'set_income', income: { id: newId('i'), name: 'Income', monthly: v.income!, currency: 'USDC', kind: v.steady === false ? 'irregular' : 'active', updatedAt: now } },
      { op: 'update_profile', fields: { ...(v.steady !== undefined ? { incomeStable: v.steady } : {}), ...(v.dependents !== undefined ? { dependents: v.dependents } : {}) } },
    ]
  }
  return [
    ...SAVINGS.flatMap(([k, name, type]) => v[k] ? [{ op: 'add_holding' as const, holding: { id: newId('h'), type, name, value: v[k]!, currency: 'USDC' as const, priceSource: 'self' as const, rebalanceable: defaultRebalanceable(type), updatedAt: now } }] : []),
    { op: 'update_profile', fields: { savingsAsked: true } },
  ]
}

/** Said right after a debt at 10% a year or more is saved. */
export const interestNote = (v: OnboardValues): string | null =>
  v.debtPayment && v.ratePct !== undefined && v.ratePct >= 10
    ? `${v.ratePct}% a year is high: every $1,000 costs you ${usd(v.ratePct * 10)} a year. Pay this one first.`
    : null
