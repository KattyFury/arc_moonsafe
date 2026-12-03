// V2: what a set of profile operations changes, in words: for the confirm card of chat edits and for the history of old numbers.
// Pure module (relative imports only).

import type { FinancialProfile } from '../types'
import type { ProfileOp } from './profile'

export interface Change { label: string; before?: string; after: string }

const usd = (n: number) => `$${new Intl.NumberFormat('en-US', { maximumFractionDigits: n >= 100 ? 0 : 2 }).format(n)}`
const money = (n: number, currency?: string) => currency === 'VND' ? `${new Intl.NumberFormat('en-US').format(n)} VND` : usd(n)
const yn = (v: unknown) => v === true ? 'Yes' : v === false ? 'No' : String(v)

const FIELDS: Record<string, string> = {
  age: 'Age', incomeStable: 'Income steady', dependents: 'People relying on you', soleEarner: 'Only earner at home',
  debtsComplete: 'All debts told', insured: 'Insured', cryptoSplit: 'Crypto share outside Safety (%)', planningScope: 'Plan for',
  nearGoal: 'Big expense ahead', noNearGoal: 'No big expense ahead', hasWindfalls: 'One-off income', windfallsYearly: 'One-off income a year',
  cryptoDropOk: 'Can hold through a 50% crypto drop', ageDeclined: 'Age not told',
}

const holdingValue = (h: { value?: number; currency?: string; quantity?: number; unit?: string }) =>
  h.quantity !== undefined ? `${h.quantity} ${h.unit ?? ''}`.trim() : money(h.value ?? 0, h.currency)

export function describeOps(p: FinancialProfile, ops: ProfileOp[]): Change[] {
  const out: Change[] = []
  const add = (label: string, after: string, before?: string) => { if (before !== after) out.push({ label, after, ...(before !== undefined ? { before } : {}) }) }
  for (const o of ops) {
    switch (o.op) {
      case 'update_profile':
        for (const [k, v] of Object.entries(o.fields)) {
          const label = FIELDS[k]
          if (!label) continue
          const old = (p as unknown as Record<string, unknown>)[k]
          const text = (x: unknown) => x && typeof x === 'object' ? (x as { name?: string }).name ?? 'set' : yn(x)
          add(label, text(v), old === null || old === undefined || old === false ? undefined : text(old))
        }
        break
      case 'add_holding': { const old = p.holdings.find(h => h.id === o.holding.id); add(o.holding.name, holdingValue(o.holding), old && holdingValue(old)); break }
      case 'set_holding': { const old = p.holdings.find(h => h.id === o.id); if (old) add(old.name, holdingValue({ ...old, ...o.patch }), holdingValue(old)); break }
      case 'remove_holding': { const old = p.holdings.find(h => h.id === o.id); if (old) add(old.name, 'removed', holdingValue(old)); break }
      case 'add_debt': add(o.debt.name, [o.debt.balance ? money(o.debt.balance, o.debt.currency) : '', o.debt.monthlyPayment !== null ? `${money(o.debt.monthlyPayment, o.debt.currency)}/mo` : '', o.debt.ratePct !== null ? `${o.debt.ratePct}%` : ''].filter(Boolean).join(', ') || 'added'); break
      case 'update_debt': {
        const old = p.debts.find(d => d.id === o.id)
        if (!old) break
        for (const [k, v] of Object.entries(o.patch)) {
          const name = k === 'monthlyPayment' ? 'payment a month' : k === 'ratePct' ? 'rate (%)' : k
          add(`${old.name}: ${name}`, String(v), String((old as unknown as Record<string, unknown>)[k] ?? 'not told'))
        }
        break
      }
      case 'remove_debt': { const old = p.debts.find(d => d.id === o.id); if (old) add(old.name, 'removed', money(old.balance, old.currency)); break }
      case 'set_income': case 'set_expense': {
        const line = o.op === 'set_income' ? o.income : o.expense
        const old = (o.op === 'set_income' ? p.incomes : p.expenses).find(x => x.id === line.id)
        add(`${line.name} a month`, money(line.monthly, line.currency), old && money(old.monthly, old.currency))
        break
      }
      case 'remove_income': case 'remove_expense': {
        const old = (o.op === 'remove_income' ? p.incomes : p.expenses).find(x => x.id === o.id)
        if (old) add(`${old.name} a month`, 'removed', money(old.monthly, old.currency))
        break
      }
      case 'set_sinking': {
        const old = p.sinking?.find(f => f.id === o.fund.id)
        const text = (f: { saved: number; target: number; due: string }) => `${usd(f.saved)} / ${usd(f.target)} by ${f.due}`
        add(`Saving for ${o.fund.name}`, text(o.fund), old && text(old))
        break
      }
      case 'remove_sinking': { const old = p.sinking?.find(f => f.id === o.id); if (old) add(`Saving for ${old.name}`, 'removed', usd(old.target)); break }
    }
  }
  return out
}

/** Lines for the history: only what replaced an earlier value. */
export const historyLines = (p: FinancialProfile, ops: ProfileOp[]): string[] =>
  describeOps(p, ops).flatMap(c => c.before === undefined ? [] : [`${c.label}: ${c.before} → ${c.after}`])
