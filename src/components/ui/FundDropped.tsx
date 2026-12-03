// V2: a fund that was full once and fell below its target. Nothing locks; this says so.
import { useApp } from '@/state/AppState'
import { Notice } from '@/components/ui/kit'
import { V2 } from '@/lib/v2'

export function FundDropped() {
  const { math, profile } = useApp()
  if (!V2 || !profile.profile?.fundWasFull || math.fundOk || math.floorPct === null) return null
  return <Notice tone="warning">Fund is at {Math.floor(math.floorPct)}%, refill before investing more</Notice>
}
