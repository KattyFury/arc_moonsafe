// First chat, V2: the card that confirms one answer, and the one that confirms the fund target.

import { useState } from 'react'
import { useApp } from '@/state/AppState'
import { confirmRows, monthsReason, suggestMonths, MONTH_CHOICES, type AnswerStep, type OnboardValues } from '@/lib/onboard'
import { Btn, GlassCard } from '@/components/ui/kit'

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between gap-2 text-[16px] leading-6">
    <span style={{ color: 'var(--subtle)' }}>{label}</span>
    <span className="font-semibold tabular-nums text-right" style={{ color: 'var(--ink)' }}>{value}</span>
  </div>
)

export function AnswerCard({ step, values, status, onConfirm, onEdit }: { step: AnswerStep; values: OnboardValues; status?: 'done' | 'cancelled'; onConfirm: () => void; onEdit: () => void }) {
  return (
    <GlassCard className="ml-10 p-4 flex flex-col gap-2">
      {confirmRows(step, values).map(([label, value]) => <Row key={label} label={label} value={value} />)}
      {status
        ? <p className="text-[14px] leading-5" style={{ color: 'var(--subtle)' }}>{status === 'done' ? 'Saved' : 'Not saved'}</p>
        : <div className="grid grid-cols-2 gap-2 pt-2"><Btn onClick={onConfirm}>Confirm</Btn><Btn variant="outline" onClick={onEdit}>Edit</Btn></div>}
    </GlassCard>
  )
}

export function TargetCard({ onConfirm }: { onConfirm: (months: number, targetUsd: number) => void }) {
  const { balance, moneyUsd, profile } = useApp()
  const p = { incomeStable: profile.profile?.incomeStable ?? null, dependents: profile.profile?.dependents ?? null }
  const suggested = suggestMonths(p)
  const [months, setMonths] = useState(suggested)
  const spending = balance.cashflow.spending ?? 0
  const debt = balance.cashflow.debtPayments
  return (
    <GlassCard className="ml-10 p-4 flex flex-col gap-2">
      <Row label="Emergency fund target" value={moneyUsd(spending * months)} />
      <p className="text-[14px] leading-5" style={{ color: 'var(--subtle)' }}>
        ({moneyUsd(spending - debt)} + {moneyUsd(debt)}) × {months} months. We suggest {suggested} because {monthsReason(p)}.
      </p>
      <div className="grid grid-cols-4 gap-2">
        {MONTH_CHOICES.map(m => (
          <button key={m} onClick={() => setMonths(m)} aria-pressed={m === months} className="h-10 rounded-2xl text-[14px] leading-5 font-semibold"
            style={{ background: m === months ? 'var(--accent-soft)' : 'var(--bg)', color: 'var(--ink)', border: `1px solid ${m === months ? 'var(--accent)' : 'var(--line)'}` }}>
            {m} mo
          </button>
        ))}
      </div>
      <Btn onClick={() => onConfirm(months, spending * months)}>Confirm</Btn>
    </GlassCard>
  )
}
