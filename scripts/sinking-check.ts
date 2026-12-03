// node scripts/sinking-check.ts
import assert from 'node:assert/strict'
import { monthlyNeed, monthsLeft, monthsToFill } from '../src/lib/sinking.ts'

const now = new Date(2026, 11, 3) // 3 Dec 2026
assert.equal(monthsLeft('2027-12', now), 12)
assert.equal(monthsLeft('2026-12', now), 0)
assert.equal(monthsLeft('2026-01', now), 0)
assert.equal(monthlyNeed({ target: 1200, saved: 0, due: '2027-12' }, now), 100)
assert.equal(monthlyNeed({ target: 1200, saved: 600, due: '2027-04' }, now), 150)
assert.equal(monthlyNeed({ target: 1200, saved: 300, due: '2026-11' }, now), 900)
assert.equal(monthlyNeed({ target: 1200, saved: 2000, due: '2027-12' }, now), 0)
assert.equal(monthsToFill(4000, 400), 10)
assert.equal(monthsToFill(4001, 400), 11)
assert.equal(monthsToFill(0, 400), null)
assert.equal(monthsToFill(4000, 0), null)
assert.equal(monthsToFill(null, 400), null)
console.log('sinking: all checks pass')
