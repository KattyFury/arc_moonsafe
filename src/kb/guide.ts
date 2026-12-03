// V2 knowledge page (spec 4): theory only, plain words, fixed example numbers. Sources: docs/CORE.md (what a user needs) and lessons
// 01-05 of Hieu's course. No order to follow, no scores, no exams. "Read more: <title>" in a lesson opens the section with that title.

export interface GuideSection { title: string; body: string[] }

export const GUIDE: GuideSection[] = [
  {
    title: 'How MoonSafe works',
    body: [
      'First an emergency fund, then everything else. MoonSafe teaches and does the math. It never tells you what to buy or sell.',
      'Only the USDC in your MoonSafe vault counts as the emergency fund. Cash and gold do not.',
      'Until the fund is full, splitting and buying stay closed. Once it has been full, they stay open: if it drops, you only get a warning.',
      'Opening a vault costs 1 USDC. You get free messages each day; 1 USDC buys 100 more.',
    ],
  },
  {
    title: 'Emergency fund',
    body: [
      'Money for surprises that are urgent and needed: losing your job, a hospital bill, a repair you cannot put off. Not for sales, not for investing, not for costs you already know about.',
      'Target = (spending + debt payments each month) x number of months. Example: ($800 + $200) x 6 = $6,000. With $2,000 saved, $4,000 is missing. At $400 a month that takes 10 months.',
      'MoonSafe suggests 3 months if your income is steady and nobody lives on it, 9 if one of those is not true, 12 if neither is, and 6 when it does not know. You choose.',
      'What matters most: you can reach it fast and its value stays put. It is not money to grow.',
    ],
  },
  {
    title: 'Cash flow',
    body: [
      'Cash flow = money in minus money out in the same month. $1,500 in and $1,100 out leaves $400. Left over builds wealth; short every month means savings shrink or debt grows.',
      'Split spending into needs, wants, and saving or paying debt. One common guide is 50 / 30 / 20: of $1,000, that is $500, $300 and $200. It is a guide, not a law.',
      'Pay yourself first: set money aside for your goals before spending on wants, after the bills you must pay.',
      'Income that jumps around? Use your average over a few months. Keep extra from good months for slow ones. Do not turn a one-off windfall into a monthly habit.',
    ],
  },
  {
    title: 'Sinking fund',
    body: [
      'Money for a cost you can see coming: school fees, insurance, a new laptop. The emergency fund is for the ones you cannot see coming.',
      'Each month = (amount needed - saved so far) / months left. A $1,200 laptop in 12 months with $240 saved: $80 a month.',
      'Do not take it from the emergency fund. Money you need soon should stay safe and easy to reach.',
    ],
  },
  {
    title: 'Debt',
    body: [
      'Look at the yearly rate, fees, how long it lasts and what happens if you miss a payment, not only the monthly payment.',
      'Example: $1,000 at 12% simple interest for one year, paid back at the end, costs $120. Instalment loans work out differently.',
      'Avalanche: pay every minimum, then put extra money on the highest rate. Usually the cheapest. Snowball: put extra on the smallest balance, for quick wins, often at a higher cost.',
      'Debt A is $1,000 at 24%, debt B is $500 at 10%. Avalanche pays A first. Snowball pays B first.',
      'MoonSafe treats debt at 10% a year or more as the one to clear first. Never borrow to speculate.',
    ],
  },
  {
    title: 'Asset allocation',
    body: [
      'Allocation means splitting money into groups, by what it is for, when you need it and how much loss you can take. Spreading out lowers the damage from one thing failing. Twenty small coins are still all crypto.',
      'All $10,000 in Bitcoin and it halves: $5,000 left. Only 20% in Bitcoin, the rest unchanged: $9,000 left. Spreading does not remove risk.',
      'A loss needs a bigger gain to recover: lose 20% and you need +25%, lose 50% and you need +100%, lose 80% and you need +400%.',
      'MoonSafe has four boxes: Emergency (vault), Safety (term deposits, bonds), Traditional (stocks, gold), Crypto. A common starting rule puts your age in Safety: at 30, $300 of every $1,000 outside the emergency fund. Crypto is at most half of the rest, here $350.',
      'Age is only a starting point. Your goals, when you need the money and how much loss you can really afford matter too.',
      'Cash and deposits: easy to reach or steady, but prices rise. Bonds: a loan that pays interest, can lose value or default. Stocks: owning part of a business, swings a lot. Gold: spreads risk, pays no income. Bitcoin: swings very hard. Small coins: you can lose it all. Property: slow to sell.',
      'Under 1 year, keep money safe. Beyond 5 years, you can consider growth.',
    ],
  },
  {
    title: 'Rebalancing',
    body: [
      'Prices move, so your split drifts. $2,000 as 50% deposit, 30% stocks, 20% Bitcoin: if Bitcoin rises from $400 to $900, the split becomes 40 / 24 / 36.',
      'Ways people bring it back: on a schedule (every 6 to 12 months), when a group is 5 points off, or by sending new savings to the smaller groups. Selling can cost fees and tax.',
      'It is not about guessing tops or bottoms. MoonSafe explains it and never tells you to sell or buy.',
    ],
  },
  {
    title: 'USDC risks',
    body: [
      'USDC is a stablecoin: it aims to be worth $1. It is not a bank deposit and has no deposit insurance.',
      'It can fall below $1, the company behind it can have trouble, a smart contract can have a bug, a wallet can be lost, and turning it into local money has a fee and an exchange rate.',
      'Money in dollars can also move against the money you spend every day.',
    ],
  },
]
