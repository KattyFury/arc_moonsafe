// V2 knowledge page: a sheet over the chat with a table of contents. It scrolls (a reading page, like the chat).

import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { GUIDE } from '@/kb/guide'

export function GuideSheet({ open, onClose }: { open: string; onClose: () => void }) {
  const refs = useRef<Record<string, HTMLElement | null>>({})
  const go = (title: string) => refs.current[title]?.scrollIntoView({ block: 'start' })
  useEffect(() => { if (open) go(open) }, [open])
  return (
    <div className="fixed inset-0 z-50 flex items-end lg:items-center lg:justify-center" style={{ background: 'rgba(0,0,0,0.4)' }} onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Learn" onClick={e => e.stopPropagation()}
        className="sheet-in w-full h-[90dvh] lg:max-w-[640px] flex flex-col rounded-t-[28px] lg:rounded-[24px]" style={{ background: 'var(--bg)' }}>
        <div className="flex items-center justify-between px-6 pt-4 pb-2">
          <h2 className="font-bold text-[24px] leading-8" style={{ color: 'var(--ink)' }}>Learn</h2>
          <button onClick={onClose} aria-label="Close" className="w-10 h-10 rounded-full flex items-center justify-center" style={{ color: 'var(--ink)' }}><X size={24} /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 pb-8 flex flex-col gap-6">
          <nav className="flex flex-wrap gap-2">
            {GUIDE.map(s => (
              <button key={s.title} onClick={() => go(s.title)} className="h-10 px-4 rounded-full text-[14px] leading-5 font-semibold" style={{ border: '1px solid var(--line)', color: 'var(--ink)' }}>{s.title}</button>
            ))}
          </nav>
          {GUIDE.map(s => (
            <section key={s.title} ref={el => { refs.current[s.title] = el }} className="flex flex-col gap-2 scroll-mt-2">
              <h3 className="font-semibold text-[20px] leading-7" style={{ color: 'var(--ink)' }}>{s.title}</h3>
              {s.body.map((p, i) => <p key={i} className="text-[16px] leading-6" style={{ color: 'var(--ink)' }}>{p}</p>)}
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
