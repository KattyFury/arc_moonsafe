// V2: the confirm card for numbers changed by chatting, and the age question once the emergency fund is full.

import { useState } from 'react'
import type { Change } from '@/lib/changes'
import { Btn, GlassCard } from '@/components/ui/kit'

export function ChangeCard({ changes, status, onConfirm, onEdit }: { changes: Change[]; status?: 'done' | 'cancelled'; onConfirm: () => void; onEdit: () => void }) {
  return (
    <GlassCard className="ml-10 p-4 flex flex-col gap-2">
      {changes.map((c, i) => (
        <div key={i} className="flex justify-between gap-2 text-[16px] leading-6">
          <span style={{ color: 'var(--subtle)' }}>{c.label}</span>
          <span className="font-semibold tabular-nums text-right" style={{ color: 'var(--ink)' }}>{c.before !== undefined ? `${c.before} → ${c.after}` : c.after}</span>
        </div>
      ))}
      {status
        ? <p className="text-[14px] leading-5" style={{ color: 'var(--subtle)' }}>{status === 'done' ? 'Saved' : 'Not saved'}</p>
        : <div className="grid grid-cols-2 gap-2 pt-2"><Btn onClick={onConfirm}>Confirm</Btn><Btn variant="outline" onClick={onEdit}>Edit</Btn></div>}
    </GlassCard>
  )
}

export function AgeCard({ onAge, onSkip }: { onAge: (age: number) => void; onSkip: () => void }) {
  const [text, setText] = useState('')
  const age = Number(text)
  const ok = Number.isInteger(age) && age >= 16 && age <= 100
  return (
    <GlassCard className="ml-10 p-4 flex flex-col gap-2">
      <p className="text-[16px] leading-6" style={{ color: 'var(--ink)' }}>Your emergency fund is full. How old are you? It sets your Safety share.</p>
      <input value={text} onChange={e => setText(e.target.value.replace(/\D/g, '').slice(0, 3))} inputMode="numeric" aria-label="Your age" placeholder="Age"
        className="h-12 px-4 rounded-2xl text-[16px] outline-none border border-[var(--line)] focus:border-[var(--accent)]" style={{ background: 'var(--bg)', color: 'var(--ink)' }} />
      <div className="grid grid-cols-2 gap-2"><Btn disabled={!ok} onClick={() => onAge(age)}>Confirm</Btn><Btn variant="outline" onClick={onSkip}>Skip (use 30)</Btn></div>
    </GlassCard>
  )
}
