// Cash flow by the MoonSafe framework (spec 6): income (active / passive / irregular), spending, debt payments per month, the
// monthly surplus and the "Passive / Spending" bar (100% is financial freedom). Balance Sheet v2 (Hieu, 2026-10-31): cash flow and
// debt are one block, because together they size the emergency fund; `full` adds each debt and the fund target under the lines.
// Used on Balance and in the chat (show_cashflow).

import { useApp } from '@/state/AppState'
import { KB } from '@/kb/kb'
import { monthlyNeed, monthsToFill } from '@/lib/sinking'

// V2 only (scripts/deploy-v2.mjs sets it): shares of income, sinking funds, months to a full fund.
const V2 = import.meta.env.VITE_V2 === '1'

export function CashflowCard({ compact = false, full = false }: { compact?: boolean; full?: boolean }) {
  const { balance, moneyUsd, profile } = useApp()
  const cf = balance.cashflow
  const ratio = cf.passiveRatio
  const free = ratio !== null && ratio >= 1
  // Income, Spending and Debt payments are the main lines: bold, in ink (black). What sits under them (Active, Passive, Irregular,
  // each debt) is secondary: regular weight in `grey` (--subtle, the brand's secondary text colour), indented.
  // 'value' keeps the older look for the results (Surplus, the fund target): grey label, bold value.
  const row = (label: string, value: string, kind: 'main' | 'sub' | 'value' | 'plain' = 'plain') => (
    <div key={label} className={`flex justify-between gap-2 text-[14px] leading-5 ${kind === 'main' ? 'font-semibold' : ''}`}>
      <span className={`min-w-0 truncate ${kind === 'sub' ? 'pl-2' : ''}`} style={{ color: kind === 'main' ? 'var(--ink)' : 'var(--subtle)' }}>{label}</span>
      <span className={`tabular-nums whitespace-nowrap ${kind === 'value' ? 'font-semibold' : ''}`} style={{ color: kind === 'sub' ? 'var(--subtle)' : 'var(--ink)' }}>{value}</span>
    </div>
  )
  const funds = V2 ? profile.profile?.sinking ?? [] : []
  if (cf.income === null && cf.spending === null && !balance.debts.lines.length && !funds.length) return <p className="text-[14px] leading-5" style={{ color: 'var(--subtle)' }}>Tell the agent what you earn, spend and owe in a month.</p>
  // Spending here is without the debt payments, which get their own line (the form asks spending "not counting debt payments").
  const living = cf.spending === null ? null : cf.spending - cf.debtPayments
  const debtName = (l: typeof balance.debts.lines[number]) => [l.debt.name, KB.debt_types.find(t => t.key === l.debt.type)?.label ?? 'type not told yet']
    .filter((x, k, a) => a.findIndex(y => y.toLowerCase() === x.toLowerCase()) === k).join(', ') + (l.debt.ratePct !== null ? `, ${l.debt.ratePct}%` : '')
  const fund = balance.fund
  const aside = funds.reduce((sum, f) => sum + monthlyNeed(f), 0)
  const left = cf.surplus === null ? null : cf.surplus - aside
  const months = V2 ? monthsToFill(fund.gap, left) : null
  // A line's share of the month's income.
  const bar = (value: number | null, color: string) => V2 && !compact && cf.income && value !== null ? (
    <div className="h-2 rounded-full mb-1" style={{ background: 'var(--surface-muted)' }} role="img" aria-label={`${Math.round(value / cf.income * 100)}% of income`}>
      <div className="fill-in h-full rounded-full" style={{ width: `${Math.min(100, Math.max(0, value / cf.income * 100))}%`, background: color }} />
    </div>
  ) : null
  const monthName = (due: string) => new Date(`${due}-01T00:00:00`).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-1">
        {row('Income', cf.income === null ? '–' : moneyUsd(cf.income), 'main')}
        {!compact && cf.income !== null && <>{row('Active', moneyUsd(cf.active), 'sub')}{cf.passive > 0 && row('Passive', moneyUsd(cf.passive), 'sub')}{cf.irregular > 0 && row('Irregular', moneyUsd(cf.irregular), 'sub')}</>}
        {row('Spending', living === null ? '–' : moneyUsd(living), 'main')}
        {bar(living, 'var(--ink)')}
        {row('Debt payments', moneyUsd(cf.debtPayments), 'main')}
        {bar(cf.debtPayments, 'var(--ink)')}
        {full && balance.debts.lines.slice(0, 3).map(l => row(debtName(l), [l.usd ? moneyUsd(l.usd) : '', l.monthlyUsd !== null ? `${moneyUsd(l.monthlyUsd)}/mo` : ''].filter(Boolean).join(', '), 'sub'))}
        {full && balance.debts.lines.length > 3 && row(`+${balance.debts.lines.length - 3} more`, '', 'sub')}
      </div>
        {funds.length > 0 && <>{row('Set aside', moneyUsd(aside), 'main')}{bar(aside, 'var(--accent)')}</>}
        {!compact && funds.slice(0, 3).map(f => row(`${f.name}, due ${monthName(f.due)}`, `${moneyUsd(f.saved)} / ${moneyUsd(f.target)}`, 'sub'))}
        {!compact && funds.length > 3 && row(`+${funds.length - 3} more goals`, '', 'sub')}
      {left !== null && left < 0 && V2
        ? <div className="flex justify-between gap-2 text-[14px] leading-5 font-semibold" style={{ color: 'var(--danger)' }}><span>Short each month</span><span className="tabular-nums">{moneyUsd(-left)}</span></div>
        : V2 && left !== null
        ? <div className="flex justify-between gap-2 text-[14px] leading-5"><span style={{ color: 'var(--subtle)' }}>Left each month</span><span className="font-semibold tabular-nums" style={{ color: 'var(--success)' }}>{moneyUsd(left)}</span></div>
        : row('Left each month', left === null ? '–' : moneyUsd(left), 'value')}
      {bar(left, 'var(--success)')}
      {full && row('Emergency fund target', fund.floorUsd === null ? 'needs your spending' : `${moneyUsd(fund.floorUsd)}, ${fund.floorMonths} months`, 'value')}
      {full && months !== null && row(`${moneyUsd(fund.gap!)} to go`, `about ${months} month${months === 1 ? '' : 's'}`, 'sub')}
      {V2 && full && !!profile.profile?.history?.length && (
        <details className="text-[14px] leading-5" style={{ color: 'var(--subtle)' }}>
          <summary className="cursor-pointer font-semibold">History</summary>
          <ul className="flex flex-col gap-1 pt-2">{profile.profile.history.slice(-8).reverse().map((h, i) => <li key={i}>{h}</li>)}</ul>
        </details>
      )}
      {ratio !== null && (
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-[14px] leading-5">
            <span style={{ color: 'var(--subtle)' }}>Passive / Spending</span>
            <span className="font-semibold tabular-nums" style={{ color: free ? 'var(--success)' : 'var(--ink)' }}>{Math.round(ratio * 100)}%{free ? ', financial freedom' : ''}</span>
          </div>
          <div className="h-2 rounded-full" style={{ background: 'var(--surface-muted)' }} role="img" aria-label={`Passive income covers ${Math.round(ratio * 100)}% of spending`}>
            <div className="fill-in h-full rounded-full" style={{ width: `${Math.min(100, ratio * 100)}%`, background: free ? 'var(--success)' : 'var(--accent)' }} />
          </div>
        </div>
      )}
    </div>
  )
}
