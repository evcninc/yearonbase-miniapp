# YearOnBase — Farcaster Mini App

A standalone Farcaster Mini App for YearOnBase. Paste any Base wallet address
and see a "Your Year on Base 2026" card with the live ETH balance and total
outgoing transaction count, read directly from the public Base RPC
(`https://mainnet.base.org`). No wallet connection and no signing.

Publisher: [@yearonbase](https://farcaster.xyz/yearonbase)

> Note: this app does **not** embed yearonbase.xyz (that domain is not ours
> and blocks iframes). It only links out to it.

## Stack

- Vite + TypeScript (vanilla, no framework)
- `@farcaster/miniapp-sdk` — `ready()`, context username, `composeCast`,
  `addMiniApp`, `openUrl` (with web fallbacks outside Farcaster)

## Local development

```bash
npm install
npm run dev
```

## Deploy to Vercel

1. Import this repository into Vercel.
2. In **Settings → Build and Deployment**, set:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Deploy. Note the production domain Vercel assigns.

### If the Vercel domain is not `yearonbase.vercel.app`

The placeholder domain `https://yearonbase.vercel.app` is baked into:

- `public/.well-known/farcaster.json` (every URL field)
- `index.html` (`fc:miniapp` / `fc:frame` embed meta + `og:image`)
- `src/main.ts` (`APP_URL`, used as the share-cast embed)

Replace every occurrence with the real production domain, commit, and
redeploy **before** signing the manifest — the signed domain must exactly
match the domain serving `/.well-known/farcaster.json`.

## Sign the manifest (account association)

`public/.well-known/farcaster.json` ships with placeholder
`accountAssociation` values (`TODO_FILL_AFTER_DEPLOY_SIGN_WITH_YEARONBASE`).
They must be replaced after the first deploy:

1. Confirm `https://<your-domain>/.well-known/farcaster.json` loads publicly.
2. Open the Farcaster Developers manifest tool:
   https://farcaster.xyz/~/developers
3. Enter the production domain and generate the account association,
   signing with the **@yearonbase** Farcaster account.
4. Paste the generated `header`, `payload`, and `signature` into
   `public/.well-known/farcaster.json`, replacing the placeholders.
5. Commit and redeploy, then re-check the live manifest URL.

## Validate

1. In https://farcaster.xyz/~/developers, run the Mini App preview /
   manifest validation against the production domain.
2. Confirm: manifest parses, account association verifies for @yearonbase,
   the embed renders with the poster image and "Open YearOnBase" button,
   and the app opens inside Farcaster without an infinite loading screen
   (`sdk.actions.ready()` is called on load).
3. Cast the app URL from @yearonbase and confirm the embed launches the
   Mini App.

## Honest-data note

The card shows the wallet's **current** ETH balance and its **total**
outgoing transaction count (nonce). It does not claim to be a 2026-only
statistic, and no numbers are invented.
