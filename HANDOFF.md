# HANDOFF: MoonSafe

Current state as of 2026-12-03. Read `docs/CORE.md` first (settled core, above any spec; sections 11-12 are the newest).
Latest spec: [docs/SPEC-2026-12-03.md](docs/SPEC-2026-12-03.md). Vault V2 spec: [docs/SPEC-V2.md](docs/SPEC-V2.md). History: [docs/archive/](docs/archive/handoff-through-2026-12-03.md).

## Next

1. **Next session: Claude tests all of V2 itself** in Hieu's Chrome (Claude in Chrome) on test.moonsafe.app (Hieu, 2026-12-04). Never done logged in yet.
   - Hieu logs in and signs every transaction; Claude never signs. Real USDC: keep any amount tiny.
   - Declare tiny test numbers only, e.g. income $0.20, expenses $0.10.
   - Cover every screen and flow of spec 2026-12-03; check by eye, 393 and 1440 wide. Report what is wrong with screenshots, and what was not tested.
   - Chat has a 20 messages/day quota.
2. Hieu reviews copy written by Claude: knowledge page `src/kb/guide.ts`, lessons `src/lib/lessons.ts`, and the onboarding lines in `src/components/screens/ChatScreen.tsx` ("Here is your emergency fund target...", "Thanks, that is all I need...").
3. Hieu sends one chat message on moonsafe.app to confirm Claude answers (only unauthenticated 401 was checked).

## Live

| Site | Pages project | What | Deploy |
|---|---|---|---|
| moonsafe.app + www | `moonsafe` | V1, real users | `bun run cf:deploy` with `VITE_NETWORK=mainnet VITE_FACTORY_ADDRESS=0xA9A5447a1Dd9874c25238d69E285249Fa1c9E10A`. Ask Hieu first. |
| test.moonsafe.app + v2.moonsafe.app | `moonsafe-v2` | V2, Hieu's testing only | `node scripts/deploy-v2.mjs` |

- `CF_API_TOKEN` in keys.env: new token `claude-deploy` (2026-12-04; Pages, D1, KV, Workers Scripts Edit; no zone/DNS). API reads verified; no deploy run with it yet. Export it as `CLOUDFLARE_API_TOKEN` (`CF_ACCOUNT_ID` as `CLOUDFLARE_ACCOUNT_ID`).
- Both sites use the **V1 factory on Arc mainnet: real USDC**.
- AI: **Claude Haiku only** (V1 and V2); OpenAI removed from code, its secret deleted from `moonsafe`. Reason: free OpenAI tokens require data sharing. Old eval scripts may still pass an OpenAI key.
- Local folder is `arc_moonsafe`; the git remote keeps the old repo name for now.

## V2 build (spec 2026-12-03, all behind `VITE_V2=1`)

- Legal-leaning modal, new greeting, 4 first questions with Confirm / Edit cards, month table 3/9/12 (6 unknown), average income self-declared over any months.
- Split locked until the fund is full (Cash flow open); after it was full once nothing relocks, only a warning.
- Chat edits go through a confirm card, replaced values kept (Balance → Cash flow → History). Age card when full. Four timed lessons. Sinking funds via chat or the shortcut. Knowledge page (book button).
- Differs from the approved mockup: card "Edit" re-asks instead of editing in place; locked tab says "Split (locked)" with no icon in the toggle.
- Server: `functions/_lib/onboard.ts` reads first-chat answers; `record_sinking_fund` tool only when the request has `v2`.
- Checks: `bun scripts/onboard-check.ts`, `sinking-check.ts`, `kb-check.ts`, `shortcuts-check.ts`; `tsc` app and `-p scripts/tsconfig.chat.json`.

## Parked

- **Latch:** an option to consider later. It is a proxy (user chat would pass through it); price and data policy unchecked.
- CORE section 9: Terms + Privacy pages and an unticked consent box before the first chat; not built.
- Cost: about 0.2 cent a message on Haiku (estimate from the 2026-11-03 audit); Sonnet was rejected (3-4 cents). Free quota 20 messages a day per user. Spend limit at Anthropic: Hieu to set.
- **Vault V2 contract: rewritten, not deployed** (396 tests). Next there: passkey PRF test across browsers (https://v2.moonsafe.app/passkey-test/; Chrome on Windows 10: no PRF at create), then Hieu deploys implementation + factory through Arc Studio (`V2_FACTORY` for deploy-v2).
- `.arc-studio/` untracked: commit or gitignore undecided. Arc House cover: Figma `WcPHEwY8xh33OvCFrxgLcQ` node `187:207`.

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
