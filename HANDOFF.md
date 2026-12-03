# HANDOFF: MoonSafe

Current state as of 2026-11-07. Read `docs/CORE.md` first (the settled core, above any old spec).
SPEC V2 (S0–S8): [docs/SPEC-V2.md](docs/SPEC-V2.md). Deploy and contracts: `AGENTS.md`, `README.md`. History: [docs/archive/handoff-through-2026-11-07.md](docs/archive/handoff-through-2026-11-07.md).

## 2026-12-03

- **Onboarding (V2) built and deployed 2026-12-03** (modal, greeting, 4 questions with confirm cards, month table, Split locked, no relock + warning). Check: `bun scripts/onboard-check.ts`. Not tried logged in. Rest of the spec also built the same day (confirm card for chat edits + history, age card when full, four timed lessons, sinking funds via chat, knowledge page `src/kb/guide.ts`). Lesson and guide texts not yet reviewed by Hieu. Greeting approved:

  > Hi! I'm MoonSafe, your personal finance agent for Web3.
  >
  > **MoonSafe** helps you build a money base before you invest: an emergency fund kept onchain, in a vault only you can withdraw from. Once it's full, you plan how to split the rest.
  >
  > **What I do:**
  > - **Teach you:** each idea in plain words, right when you need it, with your own numbers
  > - **Plan with you:** your emergency fund target, which debt to pay first, saving for big expenses, then how to split your money
  >
  > You make every decision. I never tell you what to buy or sell.
  >
  > Let's start with 4 short questions. **1 of 4:** how much do you spend in a usual month? Don't count debt payments.

- **AI (2026-12-03): Claude Haiku only; OpenAI removed. Live on moonsafe.app (deployment d9c7ca39), `OPENAI_API_KEY` secret deleted from `moonsafe`.** Not yet tested with a real chat message. V2 still needs the `ANTHROPIC_API_KEY` secret (Desktop `moonsafe-v2-key.cmd`, run by Hieu; it also redeploys V2). Old eval scripts may still pass an OpenAI key.
- **Spec agreed with Claude Chat: [docs/SPEC-2026-12-03.md](docs/SPEC-2026-12-03.md)** (build on V2, only what it says). Not built yet.
- **Latch (spec section 7): parked, an option to consider later.** It is a proxy (user chat would pass through it); price and data policy unchecked. Alternative: prepaid + hard spend limit at the AI provider.
- CORE section 11 added (sinking fund, visual cash flow, rebalancing, taught theory).
- Built, V2 only (`VITE_V2=1`): sinking funds in "Edit cash flow", cash flow bars. tsc, V2 build and `bun scripts/sinking-check.ts` pass. **Deployed to V2**; not tried while logged in.
- Not done: agent records sinking funds in chat and teaches the new theory; desktop screenshot.
- Domains (2026-12-03): moonsafe.app + www = V1 (Pages `moonsafe`, redirect rule disabled, not deleted); test.moonsafe.app + v2.moonsafe.app = V2 (Pages `moonsafe-v2`). V2 still has no AI keys and uses the V1 mainnet factory. `cf:deploy` now updates moonsafe.app (live V1). Older lines below that call test.moonsafe.app V1 are out of date.
- Local folder is now `arc_moonsafe`; remote URL kept on the old repo name for now. `CF_API_TOKEN` in keys.env was invalid and is cleared; deploy used the wrangler login from `0xhieu/creator/hub`.

## V2 environment (2026-11-09)

- https://v2.moonsafe.app = Pages project `moonsafe-v2`, own KV `USERDATA_V2` and D1 `moonsafe-ledger-v2`, noindex, not linked. Deploy: `node scripts/deploy-v2.mjs` (`--migrate` for D1; `V2_FACTORY` once deployed). It never touches moonsafe.app.
- The app there is still V1 code on the V1 factory, with no AI keys, so chat doesn't work yet.
- Passkey PRF test (S8 #1): https://v2.moonsafe.app/passkey-test/. Results so far: Chrome on Windows 10 (Dell), built-in passkey: **no PRF** at create.

## Status

- **V1 keeps running** at **test.moonsafe.app** (since 2026-11-14 the current app is the test version; moonsafe.app + www 302-redirect there via a CF Redirect Rule until a main version exists) under CORE V1 (`docs/archive/CORE-v1-2026-11-06.md`). Privy allowed origins must include https://test.moonsafe.app.
- **CORE V2 is settled** in `docs/CORE.md` (the "Core" part + 15 counter-arguments). Left for later: placing real estate/insurance/lending/NFT; a more general prompt.
- **V2 contract is rewritten, not deployed.** 396 tests pass. `passwordKey` is indexed (Arc Studio has not re-checked this event-only change).
- **Next:** SPEC V2 S8 #1, the passkey PRF test page across browsers. In parallel, Hieu deploys the V2 implementation + factory through Arc Studio.
- `.arc-studio/` is untracked: commit or gitignore is undecided.
- Arc House cover: Figma `WcPHEwY8xh33OvCFrxgLcQ` node `187:207`, PNG on the Desktop `MoonSafe_ArcHouse_cover.png`.

## CORE V2 changes

- The agent is an **educator**: "the common rule is X, with your numbers that becomes Y", never "you should buy/sell". The BTC 7/10 guidance and "top 10" are gone; the cirBTC buy card starts empty.
- Allocation: Safety = age % (app computes it), the user splits the rest, Crypto max 50%.
- **Vault V2 replaces the 2-of-2 wallet + email design:** withdraw = wallet signature + **vault password** (generated by the app, shown once, not stored by MoonSafe). Lost wallet → another wallet + Import vault (address + password) → immediately the owner. MoonSafe holds no key and signs nothing. No guardian, OTP Resend, 7-day wait path or rescue address.
- V2 private test runs **on mainnet**, not testnet.

## Contract V2 (decided 2026-11-07)

- Vault password = 24 chars in groups of 4 (`ABCD-EFGH-…`), created in the browser. The browser derives a secp256k1 key; the vault stores only that key's address (`passwordKey`). The password never goes on chain.
- `withdraw(amount, to, deadline, sig)`: owner wallet sends + EIP-712 signature by the password key over (amount, to, nonce, deadline). `importVault(deadline, sig)`: new wallet sends + signature over (newOwner = sender, nonce, deadline). The factory updates `getVault`; import is refused if the new wallet already has a vault.
- Factory: no guardian. The owner only sets the fee (0 = off), fee recipient, and pauses new vaults. `createVault(passwordKey)`.
- **Key derivation is frozen:** key = keccak256("MoonSafe vault password v1" ‖ password) mod n, no slow KDF (24 random chars = 120 bits). Changing it later would make old vaults unopenable. Proposed alphabet: `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`.
- Deposits stay as they are: `deposit` (owner), `depositFor` (anyone, through an app button), `receive()` rejects direct sends. ERC-20-style USDC transfers (0x3600…) into a vault may not be blocked (untested on Arc), so the app should show `getBalance()` and never sum events.
- Password change is undefined in CORE. If the paper leaks, the only path today is withdrawing everything to a new vault.

## Arc Studio audit (2026-11-07)

Max preset, session `vault-v2-audit`, app `b8892037-cb06-4709-b3cf-fee63281ebfc`. **0 critical/high/medium, 5 low + 7 info.** Report: `docs/audit-vault-v2-arc-studio-2026-11-07.md`. Tests added: `contracts/test/VaultV2Audit.t.sol`. Fixed L-5 (`pragma solidity 0.8.28`) and L-1 (`MAX_SIGNATURE_WINDOW`, 1 day). L-4 accepted. L-1/L-2/L-3 + the 9 items under "What the web app must do" must be handled when building the Vault screen.

Arc Studio writes, audits and deploys contracts. CLI `@circle-fin/arc-studio-cli` 1.2.2 is installed globally. Login: Hieu runs `arc-studio login --paste` in a normal terminal. It cannot read the local repo: send files with `--file contracts/VaultV2.sol:contracts/VaultV2.sol` (see `arc-studio agent-guide`).

## Waiting on Hieu

Deploy the V2 implementation + factory through Arc Studio.
