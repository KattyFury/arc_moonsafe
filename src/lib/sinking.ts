// Sinking funds (CORE section 11): money set aside for a known expense. Tracking only: never part of
// the emergency fund, Safety, Traditional or Crypto. Pure module, no imports.

export interface SinkingFund {
  id: string
  name: string
  /** USD. */
  target: number
  saved: number
  /** Due month, YYYY-MM. */
  due: string
  updatedAt: number
}

export const isMonth = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(v)

/** Whole months from `now` to the due month; 0 when it is this month or past. */
export function monthsLeft(due: string, now = new Date()): number {
  const [y, m] = due.split('-').map(Number)
  return Math.max(0, (y - now.getFullYear()) * 12 + (m - 1 - now.getMonth()))
}

/** To set aside each month; the whole missing amount once the due month is here. */
export function monthlyNeed(f: Pick<SinkingFund, 'target' | 'saved' | 'due'>, now = new Date()): number {
  const missing = Math.max(0, f.target - f.saved)
  return Math.round((missing / Math.max(1, monthsLeft(f.due, now))) * 100) / 100
}

/** Months until the emergency fund is full if everything left goes there; null when it can't be estimated. */
export const monthsToFill = (gap: number | null, left: number | null): number | null =>
  gap === null || left === null || gap <= 0 || left <= 0 ? null : Math.ceil(gap / left - 1e-9)
