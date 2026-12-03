// V2: teaching at the right moment (spec 3). Fixed text with the user's own numbers: at most a few sentences, one small question, and
// a "Read more:" line that opens the knowledge page. The answer goes to the agent, which sees the lesson in the chat.
// Pure module (relative imports only).

export type LessonId = 'debt' | 'usdc' | 'sinking' | 'allocation'

export interface LessonFacts {
  /** The highest rate of a priority debt, null when there is none or the rate is not told. */
  debtRate: number | null
  fundMet: boolean
  fundWasFull: boolean
  vaultUsd: number | null
  targetUsd: number | null
  spendingUsd: number | null
  age: number | null
  taught: string[]
}

const usd = (n: number) => `$${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n)}`

/** The first lesson that applies now and was not given yet. */
export function nextLesson(f: LessonFacts): { id: LessonId; text: string } | null {
  const due = (id: LessonId) => !f.taught.includes(id)
  if (due('debt') && f.debtRate !== null) {
    const other = f.debtRate > 9 ? 9 : 30
    return { id: 'debt', text: `Two ways to clear debts. **Avalanche:** extra money goes to the highest rate first, which usually costs the least. **Snowball:** the smallest debt first, for quick wins.\n\nYour debt charges ${f.debtRate}%. If you also had one at ${other}%, which would avalanche pay first?\n\nRead more: Debt` }
  }
  if (due('usdc') && !f.fundMet && !f.fundWasFull && f.vaultUsd !== null && f.vaultUsd <= 0 && f.targetUsd) {
    return { id: 'usdc', text: `Before you put money in the vault: USDC aims to stay at $1, but it can slip below, its issuer or a smart contract can fail, and turning it back into local money has a cost and a rate. It is not a bank deposit.\n\nIf your ${usd(f.targetUsd)} fund lost 5% of its value, how many dollars would that be?\n\nRead more: USDC risks` }
  }
  if (due('sinking') && !f.fundMet && f.vaultUsd !== null && f.vaultUsd > 0 && f.spendingUsd) {
    return { id: 'sinking', text: `Your **emergency fund** is for surprises, like losing work or a hospital bill. A **sinking fund** is for a cost you already know is coming, like a new laptop: save a little each month for it.\n\nA $1,200 laptop in 12 months and nothing saved yet: how much a month?\n\nRead more: Sinking fund` }
  }
  if (due('allocation') && f.fundWasFull && f.age !== null) {
    return { id: 'allocation', text: `Your fund is full. Money beyond it can be split into **Safety** (term deposits, bonds), **Traditional** (stocks, gold) and **Crypto**. A common rule puts your age in Safety: at ${f.age}, that is ${usd(f.age * 10)} of every $1,000.\n\nWith $1,000 and Crypto at most half of the rest, what is the most Crypto could be?\n\nRead more: Asset allocation` }
  }
  return null
}
