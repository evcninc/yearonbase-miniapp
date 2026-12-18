import { sdk } from "@farcaster/miniapp-sdk";
import "./styles.css";

const APP_URL = "https://yearonbase.vercel.app";
const BASE_RPC = "https://mainnet.base.org";
const FARCASTER_URL = "https://farcaster.xyz";
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
/* Base meme contracts verified on-chain (symbol + decimals read via RPC). */
const MEMES = [
  { symbol: "BRETT", address: "0x532f27101965dd16442E59d40670FaF5eBB142E4" },
  { symbol: "TOSHI", address: "0xAC1Bd2486aAf3B5C0fc3Fd868558b082a531B2B4" },
  { symbol: "DEGEN", address: "0x4ed4e862860bed51a9570b96d89af5e1b0efefed" },
  { symbol: "KEYCAT", address: "0x9a26f5433671751c3276a065f57e5a02d2817973" },
  { symbol: "BENJI", address: "0xbc45647ea894030a4e9801ec03479739fa2485f0" },
  { symbol: "MIGGLES", address: "0xB1a03EdA10342529bBF8EB700a06C60441fEf25d" },
  { symbol: "HIGHER", address: "0x0578d8a44db98b23bf096a382e016e29a5ce0ffe" },
  { symbol: "TYBG", address: "0x0d97F261b1e88845184f678e2d1e7a98D9FD38dE" },
];
const TOPICS: { name: string; words: string[] }[] = [
  { name: "Building", words: ["build", "building", "ship", "shipping", "launch", "deploy", "app", "mini app", "dev"] },
  { name: "AI agents", words: ["ai", "agent", "agents", "bot", "llm"] },
  { name: "Memes", words: ["meme", "memecoin", "coin", "$"] },
  { name: "Creator coins", words: ["creator", "clanker", "zora", "coin"] },
  { name: "Trading", words: ["trade", "trading", "buy", "sell", "swap", "price", "chart"] },
];

const app = document.querySelector<HTMLElement>("#app");
if (!app) throw new Error("#app not found");


/* Pixel cat mascot drawn from scratch as SVG rects (blue cat, orange hoodie). */
const catSprite = (mode: "wave" | "walk", cls = "") => `
  <svg class="pixel-cat ${mode} ${cls}" viewBox="0 0 64 76" shape-rendering="crispEdges" aria-hidden="true">
    <rect class="cat-tail" x="50" y="46" width="6" height="22" fill="#1b5cff"/>
    <rect class="cat-tail-tip" x="50" y="40" width="6" height="8" fill="#7db4ff"/>
    <rect class="cat-leg leg-l" x="20" y="62" width="9" height="12" fill="#123a9e"/>
    <rect class="cat-leg leg-r" x="36" y="62" width="9" height="12" fill="#123a9e"/>
    <rect class="cat-shoe shoe-l" x="17" y="72" width="13" height="4" fill="#fff"/>
    <rect class="cat-shoe shoe-r" x="35" y="72" width="13" height="4" fill="#fff"/>
    <rect x="14" y="34" width="36" height="30" fill="#ff8a00"/>
    <rect x="14" y="34" width="36" height="7" fill="#ffb020"/>
    <rect x="24" y="50" width="16" height="10" fill="#e06f00"/>
    <rect x="29" y="41" width="6" height="9" fill="#fff"/>
    <rect class="cat-arm arm-l" x="6" y="36" width="9" height="24" fill="#ff8a00"/>
    <rect class="cat-paw paw-l" x="6" y="58" width="9" height="7" fill="#2f7bff"/>
    <rect class="cat-arm arm-r" x="49" y="36" width="9" height="24" fill="#ff8a00"/>
    <rect class="cat-paw paw-r" x="49" y="58" width="9" height="7" fill="#2f7bff"/>
    <rect x="12" y="4" width="9" height="12" fill="#2f7bff"/>
    <rect x="43" y="4" width="9" height="12" fill="#2f7bff"/>
    <rect x="15" y="7" width="4" height="6" fill="#ffb3d9"/>
    <rect x="45" y="7" width="4" height="6" fill="#ffb3d9"/>
    <rect x="10" y="12" width="44" height="26" fill="#2f7bff"/>
    <rect x="10" y="30" width="44" height="8" fill="#7db4ff"/>
    <rect x="18" y="21" width="7" height="9" fill="#07133a"/>
    <rect x="39" y="21" width="7" height="9" fill="#07133a"/>
    <rect x="20" y="22" width="3" height="3" fill="#fff"/>
    <rect x="41" y="22" width="3" height="3" fill="#fff"/>
    <rect x="29" y="29" width="6" height="4" fill="#ff7eb6"/>
    <rect x="14" y="29" width="6" height="4" fill="#ffb3d9"/>
    <rect x="44" y="29" width="6" height="4" fill="#ffb3d9"/>
  </svg>`;

const CONFETTI_COLORS = ["#ffc21c", "#ff8a00", "#7db4ff", "#ffffff", "#ff7eb6", "#3ddc84"];
const confettiLayer = `
  <div class="confetti" aria-hidden="true">${Array.from({ length: 30 }, (_, i) =>
    `<span style="--x:${(i * 37) % 100}%;--delay:${((i * 13) % 24) / 10}s;--dur:${2.6 + ((i * 7) % 18) / 10}s;--rot:${(i * 47) % 360}deg;background:${CONFETTI_COLORS[i % CONFETTI_COLORS.length]}"></span>`).join("")}</div>`;

const sceneSky = `
  <div class="sky" aria-hidden="true">
    <span class="cloud c1"></span><span class="cloud c2"></span>
    <span class="cloud c3"></span><span class="cloud c4"></span>
    <span class="cloud c5"></span>
    <span class="star s1"></span><span class="star s2"></span><span class="star s3"></span><span class="star s4"></span><span class="star s5"></span><span class="star s6"></span><span class="star s7"></span><span class="star s8"></span>
    <div class="road"></div>
    <div class="skyline"></div>
    <div class="base-mark"><span></span><span></span><span></span><span></span></div>
  </div>`;

const header = (id: string) => `
  <div class="screen-header">
    <img class="header-pfp" data-pfp src="/assets/icon.png" alt="" />
    <span class="header-user" data-username>@yearonbase</span>
    <span class="header-step">${id}</span>
  </div>`;

const walkScene = (bubbles: string) => `
  <div class="walk-scene" aria-hidden="true">
    <div class="walk-road"></div>
    <div class="walker">
      <div class="bubbles">${bubbles}</div>
      ${catSprite("walk", "walker-cat")}
      <img class="walker-coin spin-coin" src="/assets/icon.png" alt="" />
    </div>
    <div class="walk-coins"><span>+1 tx</span><span>+1 tx</span><span>+1 tx</span><span>+1 tx</span></div>
  </div>`;

const monthBars = (prefix: string, mini = false) => `
  <div class="month-bars${mini ? " mini" : ""}" role="img" aria-label="Outgoing transactions per month in 2026">
    ${MONTHS.map(
      (m, i) => `
      <div class="month-col" data-month="${i}">
        ${mini ? "" : `<span class="month-value" id="${prefix}-value-${i}"></span>`}
        <div class="month-bar-wrap"><div class="month-bar" id="${prefix}-bar-${i}"></div></div>
        <span class="month-label">${m}</span>
      </div>`,
    ).join("")}
  </div>`;

app.innerHTML = `
  <!-- 1. PRESS START -->
  <section id="screen-start" class="screen scene-screen" aria-label="Year on Base press start">
    ${sceneSky}
    ${confettiLayer}
    <button id="start-mute" class="mute-icon" type="button" aria-label="Toggle sound" aria-pressed="false">🔊</button>
    <div class="scene-inner">
      <h1 class="game-title">YEAR ON<br />BASE <span>2026</span></h1>
      ${catSprite("wave", "hero-cat")}
      <button id="press-start" class="black-button" type="button">
        <span class="play-icon" aria-hidden="true">▶</span>
        <span class="blink">Press Start</span>
      </button>
      <p class="scene-note">Builders, creators and traders: see your 2026 onchain activity and share your card.</p>
    </div>
  </section>

  <!-- 2. Intro video -->
  <section id="screen-intro" class="screen splash" hidden aria-label="Year on Base intro">
    <video id="intro-video" class="splash-video" src="/assets/intro.mp4" poster="/assets/poster-v2.png" muted playsinline></video>
    <div class="splash-controls">
      <button id="intro-mute" class="chip-button" type="button" aria-pressed="true">🔇 Tap for sound</button>
      <button id="intro-skip" class="chip-button" type="button">Skip ▸</button>
    </div>
  </section>

  <!-- 3. Sign in with Farcaster -->
  <section id="screen-main" class="screen scene-screen" hidden>
    ${sceneSky}
    ${confettiLayer}
    <div class="scene-inner">
      <div class="hero-duo"><img class="coin spin-coin" src="/assets/icon.png" alt="YearOnBase gold pixel coin logo" />${catSprite("wave", "hero-cat small")}</div>
      <h1 class="game-title small">YEAR ON<br />BASE <span>2026</span></h1>
      <button id="sign-in" class="black-button" type="button">
        <span class="fc-mark" aria-hidden="true">F</span>
        <span>Sign in with Farcaster</span>
      </button>
      <p id="signin-note" class="scene-note">One sign-in. One year. One Base.</p>
      <p id="signin-error" class="error" role="alert" hidden></p>
      <a id="open-farcaster" class="open-farcaster" href="${FARCASTER_URL}" target="_blank" rel="noreferrer" hidden>Open Farcaster →</a>
      <div class="manual-panel">
        <label class="label" for="manual-wallet">Or paste a Base wallet</label>
        <div class="row">
          <input id="manual-wallet" inputmode="text" autocomplete="off" spellcheck="false" placeholder="0x…" />
          <button id="manual-scan" class="primary" type="button">Scan</button>
        </div>
        <p id="manual-error" class="error" role="alert" hidden></p>
      </div>
      <footer>Publisher <a href="https://farcaster.xyz/yearonbase" target="_blank" rel="noreferrer">@yearonbase</a></footer>
    </div>
  </section>

  <!-- 4. FIRST, WHAT YOU SAID ABOUT BASE -->
  <section id="screen-said" class="screen journey-screen" hidden>
    ${sceneSky}
    <div class="journey-inner">
      ${header("1 / 8")}
      <p class="chapter-label">FIRST,</p>
      <h2 class="chapter-title">WHAT YOU SAID<br />ABOUT BASE</h2>
      ${walkScene(`<span class="bubble">gm</span><span class="bubble wide">let's see what you casted…</span>`)}
      <p id="said-status" class="scan-status" aria-live="polite">Reading your Farcaster casts…</p>
      <button class="black-button next-btn" data-next="topics" type="button">Next ▸</button>
    </div>
  </section>

  <!-- 5. Topics -->
  <section id="screen-topics" class="screen journey-screen" hidden>
    ${sceneSky}
    <div class="journey-inner">
      ${header("2 / 8")}
      <p id="topics-headline" class="big-line">Your topics are loading…</p>
      <div class="blue-panel">
        <p id="topics-total" class="panel-total">—</p>
        <div id="topics-list" class="rank-list"></div>
      </div>
      <p class="fineprint light">Topics counted from your 2026 casts that mention Base, by keyword. A cast can match more than one topic.</p>
      <button class="black-button next-btn" data-next="posted" type="button">Next ▸</button>
    </div>
  </section>

  <!-- 6. Posted about Base / top cast / views by month -->
  <section id="screen-posted" class="screen journey-screen" hidden>
    ${sceneSky}
    <div class="journey-inner">
      ${header("3 / 8")}
      <p class="big-line">You casted about Base</p>
      <p id="posted-count" class="giant-number">—</p>
      <p class="big-line sub">times this year</p>
      <article id="top-cast" class="top-cast" hidden>
        <p class="top-cast-label">★ Top cast</p>
        <p id="top-cast-text" class="top-cast-text"></p>
        <p id="top-cast-meta" class="top-cast-meta"></p>
      </article>
      <div class="blue-panel">
        <p class="panel-total" id="views-total">Views by month</p>
        <div id="views-bars" class="month-bars mini"></div>
      </div>
      <p id="posted-note" class="fineprint light"></p>
      <button class="black-button next-btn" data-next="onchain" type="button">Next ▸</button>
    </div>
  </section>

  <!-- 7. NOW, WHAT YOU DID ONCHAIN -->
  <section id="screen-onchain" class="screen journey-screen" hidden>
    ${sceneSky}
    <div class="journey-inner">
      ${header("4 / 8")}
      <p class="chapter-label">NOW,</p>
      <h2 class="chapter-title">WHAT YOU DID<br />ONCHAIN</h2>
      ${walkScene(`<span class="bubble">let's walk the chain…</span>`)}
      <p id="onchain-status" class="scan-status" aria-live="polite">Scanning your Base wallet…</p>
      <div class="scan-bar"><div id="scan-fill" class="scan-fill"></div></div>
      <button class="black-button next-btn" data-next="journey" type="button">Next ▸</button>
    </div>
  </section>

  <!-- 8. Journey: 12 months -->
  <section id="screen-journey" class="screen journey-screen" hidden>
    ${sceneSky}
    <div class="journey-inner">
      ${header("5 / 8")}
      <p class="eyebrow">★ YOUR 2026 JOURNEY ★</p>
      <h2 class="journey-title">A year on Base</h2>
      <p id="journey-wallet" class="journey-wallet"></p>
      <div class="track" aria-hidden="true">
        <div id="track-fill" class="track-fill"></div>
        <img id="track-coin" class="track-coin spin-coin" src="/assets/icon.png" alt="" />
        <div class="track-stops">${MONTHS.map((m) => `<span>${m[0]}</span>`).join("")}</div>
      </div>
      <p id="journey-month" class="journey-month">Ready?</p>
      <p id="journey-count" class="journey-count"></p>
      ${monthBars("month")}
      <p id="journey-error" class="error" role="alert" hidden></p>
      <button id="journey-next" class="black-button next-btn" data-next="memes" type="button" hidden>Next ▸</button>
      <button id="journey-skip" class="ghost" type="button" hidden>Skip journey</button>
    </div>
  </section>

  <!-- 9. Memes held -->
  <section id="screen-memes" class="screen journey-screen" hidden>
    ${sceneSky}
    <div class="journey-inner">
      ${header("6 / 8")}
      <p class="big-line">You held</p>
      <p id="memes-count" class="giant-number">—</p>
      <p class="big-line sub">of Base's top memes we checked</p>
      <p id="memes-longest" class="label-box" hidden></p>
      <div class="blue-panel">
        <div id="memes-list" class="rank-list"></div>
      </div>
      <p class="fineprint light">Balances read live from each token contract on Base. Longest hold is approximate, from month-boundary balance snapshots.</p>
      <button class="black-button next-btn" data-next="tokens" type="button">Next ▸</button>
    </div>
  </section>

  <!-- 10. Tokens / NFTs -->
  <section id="screen-tokens" class="screen journey-screen" hidden>
    ${sceneSky}
    <div class="journey-inner">
      ${header("7 / 8")}
      <p class="big-line">In your wallet right now</p>
      <p id="tokens-count" class="giant-number">—</p>
      <p class="big-line sub">tracked Base tokens held</p>
      <div id="token-icons" class="token-icons"></div>
      <p class="label-box" id="nft-note">NFTs collected: unavailable — no keyless NFT indexer, so we won't invent a number.</p>
      <p class="fineprint light">Traded-token history needs an indexer API key; this screen only shows what public Base RPC can prove: current balances.</p>
      <button class="black-button next-btn" data-next="calendar" type="button">Next ▸</button>
    </div>
  </section>

  <!-- 11. Transactions calendar -->
  <section id="screen-calendar" class="screen journey-screen" hidden>
    ${sceneSky}
    <div class="journey-inner">
      ${header("8 / 8")}
      <p class="big-line">All in, you made</p>
      <p id="cal-total" class="giant-number">—</p>
      <p class="big-line sub">outgoing transactions onchain in 2026</p>
      <p id="cal-busiest" class="label-box" hidden></p>
      <div class="blue-panel">
        <p class="panel-total">Your year, week by week</p>
        <div id="heatmap" class="heatmap" role="img" aria-label="Weekly outgoing transaction heatmap for 2026"></div>
        <div class="heatmap-legend"><span>quiet</span><span class="heat-cell h1"></span><span class="heat-cell h2"></span><span class="heat-cell h3"></span><span class="heat-cell h4"></span><span>busy</span></div>
      </div>
      <p class="fineprint light">Weekly counts approximated from monthly totals (approximate month boundaries). Outgoing transactions only.</p>
      <button class="black-button next-btn" data-next="posters" type="button">That was your 2026 ▸</button>
    </div>
  </section>

  <!-- 12. Final card -->
  <section id="screen-card" class="screen card-screen" hidden>
    ${sceneSky}
    ${confettiLayer}
    <div class="main-inner">
      <div class="user-row">
        <img id="user-pfp" class="user-pfp" src="/assets/icon.png" alt="" />
        <div>
          <p id="signed-label" class="signed-label">Your Year on Base</p>
          <p id="user-line" class="user-line"></p>
        </div>
      </div>
      <article class="card" aria-live="polite">
        <div class="card-head">
          <img src="/assets/icon.png" alt="" />
          <div>
            <p class="card-kicker">Your Year on Base</p>
            <h2>2026</h2>
          </div>
          <span class="badge">BASE</span>
        </div>
        <p id="card-address" class="address">—</p>
        <p id="card-source" class="card-source"></p>
        <div class="stats">
          <div><span>Outgoing txs in 2026</span><strong id="stat-2026">—</strong></div>
          <div><span>Busiest month</span><strong id="stat-busiest">—</strong></div>
          <div><span>Active months</span><strong id="stat-active">—</strong></div>
          <div><span>ETH balance now</span><strong id="stat-balance">—</strong></div>
          <div><span>Lifetime outgoing txs</span><strong id="stat-lifetime">—</strong></div>
          <div><span>Casts about Base</span><strong id="stat-casts">—</strong></div>
        </div>
        ${monthBars("card", true)}
        <p class="fineprint">Live from Base RPC + your Farcaster casts. Monthly counts are outgoing transactions only (wallet nonce at approximate month boundaries, UTC).</p>
      </article>
      <div class="panel">
        <label class="label" for="wallet">Scan another Base wallet</label>
        <div class="row">
          <input id="wallet" inputmode="text" autocomplete="off" spellcheck="false" placeholder="0x…" />
          <button id="check" class="primary" type="button">Scan</button>
        </div>
        <p id="error" class="error" role="alert" hidden></p>
      </div>
      <button id="share" class="black-button" type="button">Share card</button>
      <button id="add" class="ghost wide" type="button">Add Mini App</button>
      <button id="finish" class="ghost wide" type="button">Finish ▸</button>
      <p id="status" class="status" aria-live="polite"></p>
    </div>
  </section>


  <!-- 12. THAT WAS YOUR 2026 — poster carousel -->
  <section id="screen-posters" class="screen journey-screen" hidden>
    ${sceneSky}
    ${confettiLayer}
    <div class="journey-inner">
      ${header("★")}
      <div class="poster-heading">
        <h2 class="chapter-title">THAT WAS YOUR 2026</h2>
        ${catSprite("wave", "hero-cat poster-cat")}
      </div>
      <div class="carousel">
        <button id="poster-prev" class="carousel-arrow" type="button" aria-label="Previous poster">‹</button>
        <div class="poster-frame">
          <div id="poster-video" class="poster poster-video"></div>
          <div id="poster-receipt" class="poster poster-receipt" hidden></div>
          <div id="poster-card" class="poster poster-card" hidden></div>
          <div id="poster-bento" class="poster poster-bento" hidden></div>
          <span id="poster-name" class="poster-name">Video</span>
        </div>
        <button id="poster-next" class="carousel-arrow" type="button" aria-label="Next poster">›</button>
      </div>
      <div id="poster-dots" class="poster-dots" aria-hidden="true">
        <span class="active"></span><span></span><span></span><span></span>
      </div>
      <button id="poster-share" class="yellow-button" type="button">Share on Farcaster</button>
      <div class="poster-actions">
        <button id="poster-copy" class="ghost" type="button">Copy poster</button>
        <button id="poster-save" class="ghost" type="button">Save poster</button>
      </div>
      <div class="poster-secondary">
        <button id="poster-data" class="ghost" type="button">Data card</button>
        <button id="replay" class="black-button" type="button">↻ Replay</button>
        <button id="poster-finish" class="ghost" type="button">Finish ▸</button>
      </div>
      <p id="poster-status" class="status" aria-live="polite"></p>
    </div>
  </section>

  <!-- 13. Outro -->
  <section id="screen-outro" class="screen splash" hidden aria-label="Year on Base outro">
    <video id="outro-video" class="splash-video" src="/assets/outro.mp4" poster="/assets/poster-v2.png" muted playsinline></video>
    <div class="splash-controls">
      <button id="outro-mute" class="chip-button" type="button" aria-pressed="true">🔇 Tap for sound</button>
      <button id="outro-skip" class="chip-button" type="button">Back ▸</button>
    </div>
  </section>
`;

const $ = <T extends HTMLElement>(id: string) => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`#${id} not found`);
  return el as T;
};
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const ADDRESS_RE = /^0x[0-9a-fA-F]{40}$/;

const screenIds = [
  "start", "intro", "main", "said", "topics", "posted", "onchain",
  "journey", "memes", "tokens", "calendar", "posters", "card", "outro",
] as const;
type ScreenName = (typeof screenIds)[number];
const screens = Object.fromEntries(screenIds.map((n) => [n, $(`screen-${n}`)])) as Record<ScreenName, HTMLElement>;

let currentScreen: ScreenName = "start";
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function countUp(el: HTMLElement) {
  const target = Number(el.dataset.count);
  if (!Number.isFinite(target)) return;
  const suffix = el.dataset.suffix ?? "";
  const format = (n: number) => `${Math.round(n).toLocaleString("en-US")}${suffix}`;
  if (reducedMotion() || target === 0) { el.textContent = format(target); return; }
  const start = performance.now();
  const dur = 900;
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / dur);
    el.textContent = format(target * (1 - Math.pow(1 - t, 3)));
    if (t < 1 && el.offsetParent !== null) requestAnimationFrame(tick);
    else el.textContent = format(target);
  };
  requestAnimationFrame(tick);
}
function show(name: ScreenName) {
  currentScreen = name;
  for (const [key, el] of Object.entries(screens)) el.hidden = key !== name;
  window.scrollTo(0, 0);
  screens[name].querySelectorAll<HTMLElement>("[data-count]").forEach(countUp);
  if (name === "journey") void playJourney();
}

document.querySelectorAll<HTMLButtonElement>(".next-btn").forEach((btn) => {
  btn.addEventListener("click", () => show(btn.dataset.next as ScreenName));
});

/* ---------- state ---------- */
let inFarcaster = false;
let signedIn = false;
let username = "";
let fid: number | undefined;
let pfpUrl = "";
let walletAddress = "";
let walletSource: "farcaster" | "verified" | "manual" | "" = "";
let soundOn = true;

type Cast = { text: string; timestamp: number; likes: number; recasts: number; replies: number; views: number; hash: string };
type CastsData = {
  available: boolean;
  reason?: "unlinked" | "unavailable";
  capped: boolean;
  baseCasts: Cast[];
  topics: { name: string; count: number; pct: number }[];
  topCast?: Cast;
  viewsByMonth: number[];
  viewsTotal: number;
};
type MemeHolding = { symbol: string; balance: bigint; heldSinceMonth?: number };
type OnchainData = {
  available: boolean;
  memesAvailable: boolean;
  months: number[];
  total2026: number;
  busiestMonth: number;
  activeMonths: number;
  balanceWei: bigint;
  lifetime: number;
  memes: MemeHolding[];
  weeks: number[];
  busiestWeek: number;
};
let castsData: CastsData | undefined;
let onchainData: OnchainData | undefined;
let onchainError = "";
let journeyPlayedFor = "";

function shortAddress(address: string) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}
function sourceLabel() {
  return walletSource === "farcaster"
    ? "Farcaster wallet"
    : walletSource === "verified"
      ? "Verified Farcaster address"
      : walletSource === "manual"
        ? "Manual wallet address"
        : "";
}
function formatEth(wei: bigint) {
  const whole = wei / 10n ** 18n;
  const frac = (wei % 10n ** 18n).toString().padStart(18, "0").slice(0, 6).replace(/0+$/, "");
  return `${whole.toString()}${frac ? `.${frac}` : ""} ETH`;
}
function formatToken(raw: bigint) {
  const whole = raw / 10n ** 18n;
  if (whole >= 1000n) return whole.toLocaleString("en-US");
  const frac = (raw % 10n ** 18n).toString().padStart(18, "0").slice(0, 2).replace(/0+$/, "");
  return `${whole.toString()}${frac ? `.${frac}` : ""}`;
}
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error("timeout")), ms)),
  ]);
}

/* ---------- Farcaster context ---------- */
type FarcasterUser = {
  fid?: number;
  username?: string;
  pfpUrl?: string;
  verifiedAddresses?: { ethAddresses?: string[] };
};
async function readContextUser(): Promise<FarcasterUser | undefined> {
  try {
    const context = await withTimeout(sdk.context, 2000);
    return context?.user as FarcasterUser | undefined;
  } catch {
    return undefined;
  }
}
function applyUser(user: FarcasterUser | undefined) {
  if (!user) return;
  username = user.username ?? username;
  fid = user.fid ?? fid;
  if (user.pfpUrl) pfpUrl = user.pfpUrl;
  document.querySelectorAll<HTMLImageElement>("[data-pfp]").forEach((img) => {
    if (pfpUrl) img.src = pfpUrl;
  });
  document.querySelectorAll<HTMLElement>("[data-username]").forEach((el) => {
    el.textContent = username ? `@${username}` : fid ? `FID ${fid}` : "@yearonbase";
  });
  const verified = user.verifiedAddresses?.ethAddresses?.[0];
  if (verified && ADDRESS_RE.test(verified) && !walletAddress) {
    walletAddress = verified;
    walletSource = "verified";
  }
}
async function initFarcaster() {
  try {
    inFarcaster = await withTimeout(sdk.isInMiniApp(), 2000);
  } catch {
    inFarcaster = false;
  }
  if (inFarcaster) {
    applyUser(await readContextUser());
    if (username) $("signin-note").textContent = `gm @${username} — one sign-in to see your year.`;
  } else {
    $("signin-note").textContent = "Sign-in works inside Farcaster. You can still scan any Base wallet below.";
    $("open-farcaster").hidden = false;
  }
  try {
    await sdk.actions.ready();
  } catch {
    // ready() only matters inside a Farcaster host.
  }
}

/* ---------- videos ---------- */
const introVideo = $<HTMLVideoElement>("intro-video");
const outroVideo = $<HTMLVideoElement>("outro-video");
function wireVideo(video: HTMLVideoElement, muteId: string, skipId: string, onDone: () => void) {
  const muteBtn = $<HTMLButtonElement>(muteId);
  const skipBtn = $<HTMLButtonElement>(skipId);
  const sync = () => {
    muteBtn.textContent = video.muted ? "🔇 Tap for sound" : "🔊 Mute";
    muteBtn.setAttribute("aria-pressed", String(video.muted));
  };
  muteBtn.addEventListener("click", () => {
    video.muted = !video.muted;
    soundOn = !video.muted;
    if (!video.muted) void video.play().catch(() => undefined);
    sync();
  });
  skipBtn.addEventListener("click", () => {
    video.pause();
    onDone();
  });
  video.addEventListener("ended", onDone);
  sync();
  return sync;
}
const syncIntroMute = wireVideo(introVideo, "intro-mute", "intro-skip", () => show("main"));
wireVideo(outroVideo, "outro-mute", "outro-skip", () => show("card"));

$("start-mute").addEventListener("click", () => {
  soundOn = !soundOn;
  $("start-mute").textContent = soundOn ? "🔊" : "🔇";
  $("start-mute").setAttribute("aria-pressed", String(!soundOn));
});
$("press-start").addEventListener("click", () => {
  show("intro");
  introVideo.muted = !soundOn;
  syncIntroMute();
  introVideo.currentTime = 0;
  introVideo.play().catch(() => {
    introVideo.muted = true;
    syncIntroMute();
    introVideo.play().catch(() => show("main"));
  });
});

/* ---------- Base RPC (batched, paced under the public rate limit) ---------- */
let rpcId = 0;
async function rpcBatch(calls: [string, unknown[]][]): Promise<string[]> {
  // Small-response calls only (nonce / balance / balanceOf). Every fetch has
  // a 12s abort timeout and at most 3 attempts, so a hung RPC can never
  // freeze the scan screen.
  for (let attempt = 0; ; attempt++) {
    const body = calls.map(([method, params]) => ({ jsonrpc: "2.0", id: ++rpcId, method, params }));
    let json: { id: number; result?: unknown; error?: { code?: number; message?: string } }[];
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 12000);
      try {
        const res = await fetch(BASE_RPC, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(body),
          signal: ctrl.signal,
        });
        if (!res.ok) throw new Error(`Base RPC error (${res.status})`);
        json = (await res.json()) as typeof json;
      } finally {
        clearTimeout(timer);
      }
    } catch (err) {
      if (attempt < 2) {
        await sleep(700 * (attempt + 1));
        continue;
      }
      throw err;
    }
    if (!Array.isArray(json)) throw new Error("Unexpected Base RPC response");
    const byId = new Map(json.map((x) => [x.id, x]));
    const failed = body.map((b) => byId.get(b.id)).filter((x) => !x || x.error || x.result === undefined || x.result === null);
    if (failed.length) {
      const rateLimited = failed.some((x) => x?.error?.code === -32007);
      if (rateLimited && attempt < 2) {
        await sleep(900 * (attempt + 1));
        continue;
      }
      throw new Error(failed[0]?.error?.message ?? "Unexpected Base RPC response");
    }
    return body.map((b) => byId.get(b.id)!.result as string);
  }
}
const hex = (n: number) => "0x" + n.toString(16);
const balanceOfData = (address: string) =>
  "0x70a08231" + address.toLowerCase().replace("0x", "").padStart(64, "0");

/* Verified Base block anchors (checked on-chain): last block at/before
   2026-01-01 and 2026-12-01 UTC. Month-start blocks between them are
   linearly interpolated — labelled approximate in the UI. No runtime
   eth_getBlockByNumber binary search (giant block objects hung the scan). */
const ANCHOR_JAN_BLOCK = 40218126;
const ANCHOR_DEC_BLOCK = 64464126;
function monthStartBlocks(latest: number): number[] {
  const janTs = Date.UTC(2026, 0, 1);
  const decTs = Date.UTC(2026, 11, 1);
  return MONTHS.map((_, m) => {
    if (m === 0) return ANCHOR_JAN_BLOCK;
    if (m === 11) return Math.min(ANCHOR_DEC_BLOCK, latest);
    const f = (Date.UTC(2026, m, 1) - janTs) / (decTs - janTs);
    return Math.round(ANCHOR_JAN_BLOCK + f * (ANCHOR_DEC_BLOCK - ANCHOR_JAN_BLOCK));
  });
}
const emptyOnchain = (): OnchainData => ({
  available: false,
  memesAvailable: false,
  months: MONTHS.map(() => 0),
  total2026: 0,
  busiestMonth: 0,
  activeMonths: 0,
  balanceWei: 0n,
  lifetime: 0,
  memes: MEMES.map((t) => ({ symbol: t.symbol, balance: 0n })),
  weeks: Array.from({ length: 53 }, () => 0),
  busiestWeek: 0,
});

async function scanOnchain(address: string, onProgress: (pct: number, label: string) => void): Promise<OnchainData> {
  // Never throws: any failed section comes back unavailable and the flow
  // still continues to the journey and the final posters.
  const data = emptyOnchain();
  try {
    onProgress(10, "Reading your transaction count at each month (approximate month boundaries)…");
    let latest = ANCHOR_DEC_BLOCK;
    try {
      const [latestHex] = await rpcBatch([["eth_blockNumber", []]]);
      latest = Math.max(ANCHOR_DEC_BLOCK, parseInt(latestHex, 16) || ANCHOR_DEC_BLOCK);
    } catch { /* anchor fallback keeps the scan moving */ }
    const monthBlocks = monthStartBlocks(latest);
    const nonceHexes = await rpcBatch([
      ...monthBlocks.map((b) => ["eth_getTransactionCount", [address, hex(b)]] as [string, unknown[]]),
      ["eth_getTransactionCount", [address, "latest"]],
      ["eth_getBalance", [address, "latest"]],
    ]);
    const nonces = nonceHexes.slice(0, 13).map((h) => parseInt(h, 16));
    data.balanceWei = BigInt(nonceHexes[13]);
    data.months = nonces.slice(0, 12).map((n, i) => Math.max(0, (i < 11 ? nonces[i + 1] : nonces[12]) - n));
    data.total2026 = data.months.reduce((a, b) => a + b, 0);
    data.busiestMonth = data.months.indexOf(Math.max(...data.months));
    data.activeMonths = data.months.filter((n) => n > 0).length;
    data.lifetime = nonces[12];
    data.available = true;

    // Weekly heatmap approximated from the monthly totals (no extra RPC):
    // each month's txs spread across its weeks, labelled approximate.
    const weeks: number[] = [];
    for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2027, 0, 1); t += 7 * 86400000) {
      const m = new Date(t).getUTCMonth();
      const daysInMonth = new Date(Date.UTC(2026, m + 1, 0)).getUTCDate();
      weeks.push(Math.round((data.months[m] * 7) / daysInMonth));
    }
    data.weeks = weeks;
    data.busiestWeek = weeks.indexOf(Math.max(...weeks));

    onProgress(65, "Checking Base's top memes in your wallet…");
    try {
      const memeHexes = await rpcBatch(
        MEMES.map((t) => ["eth_call", [{ to: t.address, data: balanceOfData(address) }, "latest"]] as [string, unknown[]]),
      );
      data.memes = MEMES.map((t, i) => ({
        symbol: t.symbol,
        balance: memeHexes[i] === "0x" ? 0n : BigInt(memeHexes[i]),
      }));
      data.memesAvailable = true;
      // Longest-hold snapshots for held memes, one combined batch.
      const held = data.memes.filter((m) => m.balance > 0n);
      if (held.length) {
        onProgress(85, "Checking how long you held them…");
        const calls: [string, unknown[]][] = [];
        for (const meme of held) {
          const token = MEMES.find((t) => t.symbol === meme.symbol)!;
          for (const b of monthBlocks) {
            calls.push(["eth_call", [{ to: token.address, data: balanceOfData(address) }, hex(b)]]);
          }
        }
        const snaps: string[] = [];
        for (let i = 0; i < calls.length; i += 24) {
          snaps.push(...(await rpcBatch(calls.slice(i, i + 24))));
        }
        held.forEach((meme, k) => {
          const mine = snaps.slice(k * 12, k * 12 + 12);
          const first = mine.findIndex((h) => h !== "0x" && BigInt(h) > 0n);
          meme.heldSinceMonth = first === -1 ? 11 : first;
        });
      }
    } catch { /* memes stay unavailable; journey continues */ }
  } catch {
    // Core scan failed: return unavailable data, never hang or throw.
    onProgress(100, "Base data unavailable right now — continuing your journey.");
    return data;
  }
  onProgress(100, "Scan complete.");
  return data;
}

/* ---------- Farcaster casts (public Warpcast API via Vercel rewrite) ---------- */
type RawCast = {
  hash: string;
  text?: string;
  timestamp: number;
  reactions?: { count?: number };
  recasts?: { count?: number };
  replies?: { count?: number };
  viewCount?: number;
};
async function fetchCastsPage(fidNum: number, cursor?: string): Promise<{ casts: RawCast[]; cursor?: string }> {
  const qs = `fid=${fidNum}&limit=50${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`;
  const urls = [`/api/profile-casts?${qs}`, `https://api.warpcast.com/v2/profile-casts?${qs}`];
  let lastErr: unknown;
  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`casts API ${res.status}`);
      const json = (await res.json()) as { result?: { casts?: RawCast[] }; next?: { cursor?: string } };
      if (!json.result?.casts) throw new Error("casts API shape");
      return { casts: json.result.casts, cursor: json.next?.cursor };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("casts unavailable");
}

type ResolvedUser = { fid: number; username?: string; pfpUrl?: string };
async function resolveWalletUser(address: string): Promise<ResolvedUser | undefined> {
  const qs = `address=${encodeURIComponent(address)}`;
  const urls = [`/api/user-by-verification?${qs}`, `https://client.warpcast.com/v2/user-by-verification?${qs}`];
  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const json = (await res.json()) as {
        result?: { user?: { fid?: number; username?: string; pfp?: { url?: string } } };
      };
      const user = json.result?.user;
      if (user?.fid) return { fid: user.fid, username: user.username, pfpUrl: user.pfp?.url };
    } catch {
      // Try the next route; unresolved wallets get an honest unlinked state.
    }
  }
  return undefined;
}

async function loadCasts(fidNum: number | undefined, reason?: CastsData["reason"]): Promise<CastsData> {
  const empty: CastsData = {
    available: false, reason, capped: false, baseCasts: [], topics: [],
    viewsByMonth: MONTHS.map(() => 0), viewsTotal: 0,
  };
  if (!fidNum) return empty;
  const yearStart = Date.UTC(2026, 0, 1);
  const all: Cast[] = [];
  let cursor: string | undefined;
  let capped = false;
  for (let page = 0; page < 20; page++) {
    const got = await fetchCastsPage(fidNum, cursor);
    for (const c of got.casts) {
      all.push({
        hash: c.hash,
        text: c.text ?? "",
        timestamp: c.timestamp,
        likes: c.reactions?.count ?? 0,
        recasts: c.recasts?.count ?? 0,
        replies: c.replies?.count ?? 0,
        views: c.viewCount ?? 0,
      });
    }
    cursor = got.cursor;
    const oldest = got.casts[got.casts.length - 1];
    if (!cursor || !oldest || oldest.timestamp < yearStart) break;
    if (page === 19) capped = true;
  }
  const inYear = all.filter((c) => c.timestamp >= yearStart);
  const baseCasts = inYear.filter((c) => /\bbase\b/i.test(c.text));
  const topics = TOPICS.map((t) => {
    const count = baseCasts.filter((c) => {
      const text = c.text.toLowerCase();
      return t.words.some((w) => (w === "$" ? text.includes("$") : new RegExp(`\\b${w}\\b`).test(text)));
    }).length;
    return { name: t.name, count, pct: baseCasts.length ? Math.round((count / baseCasts.length) * 100) : 0 };
  }).sort((a, b) => b.count - a.count);
  const topCast = [...baseCasts].sort((a, b) => b.likes - a.likes)[0];
  const viewsByMonth = MONTHS.map(() => 0);
  for (const c of baseCasts) viewsByMonth[new Date(c.timestamp).getUTCMonth()] += c.views;
  return {
    available: true,
    capped,
    baseCasts,
    topics,
    topCast,
    viewsByMonth,
    viewsTotal: viewsByMonth.reduce((a, b) => a + b, 0),
  };
}

/* ---------- rendering ---------- */
function renderCasts() {
  const said = $("said-status");
  const d = castsData;
  if (!d || !d.available) {
    const unlinked = d?.reason === "unlinked";
    said.textContent = unlinked
      ? "This wallet isn't linked to a Farcaster account, so casts can't be read — your onchain data is still scanned below."
      : "Your casts couldn't be loaded right now — no numbers invented. Your onchain year is next.";
    $("topics-headline").textContent = unlinked ? "Wallet not linked to Farcaster" : "Casts unavailable";
    $("topics-total").textContent = unlinked
      ? "This wallet isn't verified on any Farcaster account we could find, so there are no casts to count. Onchain scan continues."
      : "Sign in with Farcaster to see what you said about Base.";
    $("topics-list").innerHTML = "";
    $("posted-count").textContent = "—";
    $("views-total").textContent = "Views by month — unavailable";
    $("views-bars").innerHTML = "";
    $("posted-note").textContent = "";
    $("stat-casts").textContent = "—";
    return;
  }
  const n = d.baseCasts.length;
  said.textContent = n
    ? `Found ${n} cast${n === 1 ? "" : "s"} about Base in 2026${d.capped ? " (first 1,000 casts scanned)" : ""}.`
    : "No casts about Base found in 2026 yet — the year is still yours to write.";
  const top = d.topics[0];
  $("topics-headline").innerHTML =
    n && top && top.count > 0
      ? `The word <span class="hl">${top.name}</span> took up <span class="giant-inline">${top.pct}%</span> of your Base casts`
      : "Your Base cast topics";
  $("topics-total").textContent = `${n} casts across five topics`;
  const maxTopic = Math.max(1, ...d.topics.map((t) => t.count));
  $("topics-list").innerHTML = d.topics
    .map(
      (t, i) => `
      <div class="rank-row" style="--i:${i}">
        <span class="rank-name">${t.name}</span>
        <span class="rank-bar"><span style="--w:${Math.round((t.count / maxTopic) * 100)}%"></span></span>
        <span class="rank-pct">${t.pct}%</span>
      </div>`,
    )
    .join("");
  $("posted-count").dataset.count = String(n); $("posted-count").textContent = n.toLocaleString("en-US");
  if (d.topCast) {
    $("top-cast").hidden = false;
    $("top-cast-text").textContent = d.topCast.text || "(media cast)";
    $("top-cast-meta").textContent =
      `♥ ${d.topCast.likes.toLocaleString("en-US")} likes · ↻ ${d.topCast.recasts.toLocaleString("en-US")} recasts · ` +
      `👁 ${d.topCast.views.toLocaleString("en-US")} views · ${new Date(d.topCast.timestamp).toUTCString().slice(5, 16)}`;
  } else {
    $("top-cast").hidden = true;
  }
  $("views-total").textContent = `Views by month · ${d.viewsTotal.toLocaleString("en-US")} total`;
  const maxViews = Math.max(1, ...d.viewsByMonth);
  $("views-bars").innerHTML = MONTHS.map(
    (m, i) => `
    <div class="month-col">
      <div class="month-bar-wrap"><div class="month-bar gold grow-bar" style="--h:${Math.max(3, Math.round((d.viewsByMonth[i] / maxViews) * 100))}%;--i:${i}"></div></div>
      <span class="month-label">${m}</span>
    </div>`,
  ).join("");
  $("posted-note").textContent = d.capped
    ? "Counted from your first 1,000 casts scanned — older 2026 casts may add more."
    : "Counted from your public Farcaster casts in 2026 that mention Base.";
  $("stat-casts").dataset.count = String(n); $("stat-casts").textContent = n.toLocaleString("en-US");
  renderPosters();
}

function setBars(prefix: string, months: number[], busiest: number, revealUpTo = 11) {
  const max = Math.max(1, ...months);
  months.forEach((count, i) => {
    const bar = document.getElementById(`${prefix}-bar-${i}`);
    if (bar) {
      bar.style.height = i <= revealUpTo ? `${count === 0 ? 3 : Math.max(8, Math.round((count / max) * 100))}%` : "0%";
      bar.classList.toggle("busiest", i === busiest && count > 0);
      bar.classList.toggle("zero", count === 0);
    }
    const val = document.getElementById(`${prefix}-value-${i}`);
    if (val) val.textContent = i <= revealUpTo ? String(count) : "";
  });
}

function renderOnchain() {
  const d = onchainData;
  if (!d) return;
  setBars("card", d.months, d.busiestMonth);
  $("stat-2026").dataset.count = String(d.total2026); $("stat-2026").textContent = d.available ? d.total2026.toLocaleString("en-US") : "—";
  $("stat-busiest").textContent =
    d.total2026 > 0 ? `${MONTH_NAMES[d.busiestMonth]} · ${d.months[d.busiestMonth]}` : "—";
  $("stat-active").textContent = d.available ? `${d.activeMonths} / 12` : "—";
  $("stat-balance").textContent = d.available ? formatEth(d.balanceWei) : "—";
  $("stat-lifetime").dataset.count = String(d.lifetime); $("stat-lifetime").textContent = d.available ? d.lifetime.toLocaleString("en-US") : "—";
  $("card-address").textContent = shortAddress(walletAddress);
  $("card-address").title = walletAddress;
  $("card-source").textContent = sourceLabel();
  $("user-line").textContent = username
    ? `@${username}${fid ? ` · FID ${fid}` : ""}`
    : shortAddress(walletAddress);
  $("signed-label").textContent = signedIn ? "✓ Signed in with Farcaster" : "Your Year on Base";
  if (pfpUrl) $<HTMLImageElement>("user-pfp").src = pfpUrl;

  // Memes
  const held = d.memes.filter((m) => m.balance > 0n);
  $("memes-count").dataset.count = String(held.length); $("memes-count").dataset.suffix = `/${d.memes.length}`; $("memes-count").textContent = d.memesAvailable ? `${held.length}/${d.memes.length}` : "—";
  const maxBal = held.reduce((a, m) => (m.balance > a ? m.balance : a), 0n);
  $("memes-list").innerHTML = [...d.memes]
    .sort((a, b) => (b.balance > a.balance ? 1 : -1))
    .map((m, i) => {
      const pct = maxBal > 0n ? Number((m.balance * 100n) / maxBal) : 0;
      return `
      <div class="rank-row${m.balance > 0n ? "" : " dim"}" style="--i:${i}">
        <span class="rank-name">$${m.symbol}</span>
        <span class="rank-bar"><span style="--w:${pct}%"></span></span>
        <span class="rank-pct">${m.balance > 0n ? formatToken(m.balance) : "0"}</span>
      </div>`;
    })
    .join("");
  const longest = held
    .filter((m) => m.heldSinceMonth !== undefined)
    .sort((a, b) => (a.heldSinceMonth ?? 99) - (b.heldSinceMonth ?? 99))[0];
  if (longest) {
    const since = Date.UTC(2026, longest.heldSinceMonth ?? 0, 1);
    const days = Math.max(0, Math.floor((Date.now() - since) / 86400000));
    $("memes-longest").hidden = false;
    $("memes-longest").textContent =
      `Longest hold: $${longest.symbol} — held since at least ${MONTH_NAMES[longest.heldSinceMonth ?? 0]} 2026 (~${days} days)`;
  } else {
    $("memes-longest").hidden = true;
  }

  // Tokens held
  $("tokens-count").dataset.count = String(held.length); $("tokens-count").textContent = d.memesAvailable ? String(held.length) : "—";
  $("token-icons").innerHTML = held.length
    ? held.map((m, i) => `<span class="token-chip" style="--i:${i}">$${m.symbol}<small>${formatToken(m.balance)}</small></span>`).join("")
    : `<span class="token-chip dim">No tracked memes held</span>`;

  // Calendar heatmap: 12 month rows x week cells
  $("cal-total").dataset.count = String(d.total2026); $("cal-total").textContent = d.available ? d.total2026.toLocaleString("en-US") : "—";
  if (d.total2026 > 0) {
    const weekStart = new Date(Date.UTC(2026, 0, 1) + d.busiestWeek * 7 * 86400000);
    $("cal-busiest").hidden = false;
    $("cal-busiest").textContent =
      `Busiest month: ${MONTH_NAMES[d.busiestMonth]} (${d.months[d.busiestMonth]} txs) · ` +
      `busiest week from ${weekStart.toUTCString().slice(5, 16)} (${d.weeks[d.busiestWeek]} txs)`;
  } else {
    $("cal-busiest").hidden = true;
  }
  const maxWeek = Math.max(1, ...d.weeks);
  const heatClass = (n: number) =>
    n === 0 ? "h0" : n / maxWeek <= 0.25 ? "h1" : n / maxWeek <= 0.5 ? "h2" : n / maxWeek <= 0.75 ? "h3" : "h4";
  let heat = "";
  for (let m = 0; m < 12; m++) {
    const cells = d.weeks
      .map((n, w) => ({ n, w }))
      .filter(({ w }) => new Date(Date.UTC(2026, 0, 1) + w * 7 * 86400000).getUTCMonth() === m)
      .map(({ n, w }) => `<span class="heat-cell ${heatClass(n)}" style="--i:${w}" title="${n} txs"></span>`)
      .join("");
    heat += `<div class="heat-row"><span class="heat-month">${MONTHS[m]}</span>${cells}</div>`;
  }
  $("heatmap").innerHTML = heat;
  renderPosters();
}

let journeyTimer: number | undefined;
async function playJourney() {
  $("journey-wallet").textContent = walletAddress
    ? `${shortAddress(walletAddress)} · ${sourceLabel()}`
    : "";
  if (!onchainData) {
    $("journey-month").textContent = "Scanning Base…";
    $("journey-count").textContent = "Your journey starts when the scan lands.";
    $("journey-error").hidden = true;
    return;
  }
  if (!onchainData.available) {
    $("journey-month").textContent = "Base data unavailable";
    $("journey-count").textContent = "We couldn't read this wallet from Base right now — your posters are still waiting at the end.";
    $("journey-error").hidden = true;
    $("journey-next").hidden = false;
    $("journey-skip").hidden = true;
    return;
  }
  if (journeyPlayedFor === walletAddress) {
    setBars("month", onchainData.months, onchainData.busiestMonth);
    $("journey-month").textContent = "DECEMBER 2026";
    $("journey-count").textContent = `${onchainData.total2026.toLocaleString("en-US")} outgoing transactions in 2026`;
    $("track-fill").style.width = "100%";
    $("track-coin").style.left = "calc(100% - 22px)";
    $("journey-next").hidden = false;
    $("journey-skip").hidden = true;
    return;
  }
  journeyPlayedFor = walletAddress;
  $("journey-next").hidden = true;
  $("journey-skip").hidden = false;
  const d = onchainData;
  for (let i = 0; i < 12; i++) {
    if (currentScreen !== "journey") return;
    setBars("month", d.months, d.busiestMonth, i);
    const pct = ((i + 1) / 12) * 100;
    $("track-fill").style.width = `${pct}%`;
    $("track-coin").style.left = `calc(${pct}% - 22px)`;
    $("journey-month").textContent = `${MONTH_NAMES[i].toUpperCase()} 2026`;
    $("journey-count").textContent =
      d.months[i] === 0
        ? "quiet month — 0 outgoing transactions"
        : `+${d.months[i].toLocaleString("en-US")} outgoing transaction${d.months[i] === 1 ? "" : "s"}${i === d.busiestMonth ? " ★ busiest month" : ""}`;
    await sleep(620);
  }
  $("journey-month").textContent = "YOUR YEAR ON BASE";
  $("journey-count").textContent = `${d.total2026.toLocaleString("en-US")} outgoing transactions in 2026`;
  $("journey-next").hidden = false;
  $("journey-skip").hidden = true;
}
$("journey-skip").addEventListener("click", () => {
  journeyPlayedFor = walletAddress;
  void playJourney();
});

/* ---------- flow ---------- */
function startJourney(address: string, source: typeof walletSource) {
  walletAddress = address;
  walletSource = source;
  onchainData = undefined;
  onchainError = "";
  journeyPlayedFor = "";
  show("said");
  $("said-status").textContent =
    source === "manual" || !fid
      ? "Looking up the Farcaster account linked to this wallet…"
      : "Reading your Farcaster casts…";
  $("onchain-status").textContent = `Scanning ${shortAddress(address)} on Base…`;
  $("scan-fill").style.width = "2%";

  void (async (): Promise<CastsData> => {
    // A pasted wallet must resolve to its own Farcaster account; never reuse
    // the signed-in account's casts for a different wallet.
    if (source === "manual" || !fid) {
      const resolved = await resolveWalletUser(address);
      if (!resolved) {
        return {
          available: false, reason: "unlinked", capped: false, baseCasts: [], topics: [],
          viewsByMonth: MONTHS.map(() => 0), viewsTotal: 0,
        };
      }
      fid = resolved.fid;
      if (resolved.username) username = resolved.username;
      if (resolved.pfpUrl) pfpUrl = resolved.pfpUrl;
      applyUser({ fid, username, pfpUrl });
      $("said-status").textContent = `Found @${username || fid} — reading their Farcaster casts…`;
    }
    return loadCasts(fid);
  })()
    .then((d) => {
      castsData = d;
      renderCasts();
    })
    .catch(() => {
      castsData = {
        available: false, reason: "unavailable", capped: false, baseCasts: [], topics: [],
        viewsByMonth: MONTHS.map(() => 0), viewsTotal: 0,
      };
      renderCasts();
    });

  void scanOnchain(address, (pct, label) => {
    $("scan-fill").style.width = `${pct}%`;
    $("onchain-status").textContent = label;
  })
    .then((d) => {
      onchainData = d;
      $("onchain-status").textContent = d.available
        ? `Scan complete: ${d.total2026.toLocaleString("en-US")} outgoing transactions in 2026.`
        : "Base data unavailable right now — continuing to your posters.";
      renderOnchain();
      if (currentScreen === "journey") void playJourney();
    })
    .catch(() => {
      // scanOnchain is designed not to throw; belt-and-braces so the flow
      // always reaches the journey and the final posters.
      onchainData = emptyOnchain();
      $("onchain-status").textContent = "Base data unavailable right now — continuing to your posters.";
      renderOnchain();
      if (currentScreen === "journey") void playJourney();
    });
}

function randomNonce() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
async function getFarcasterWallet(): Promise<string | undefined> {
  try {
    const provider = sdk.wallet.ethProvider;
    let accounts = (await withTimeout(provider.request({ method: "eth_accounts" }) as Promise<unknown>, 10000)) as unknown;
    if (!Array.isArray(accounts) || !accounts.length) {
      accounts = (await withTimeout(provider.request({ method: "eth_requestAccounts" }) as Promise<unknown>, 30000)) as unknown;
    }
    const first = Array.isArray(accounts) ? accounts[0] : undefined;
    return typeof first === "string" && ADDRESS_RE.test(first) ? first : undefined;
  } catch {
    return undefined;
  }
}

const signInBtn = $<HTMLButtonElement>("sign-in");
async function signIn() {
  const err = $("signin-error");
  err.hidden = true;
  if (!inFarcaster) {
    err.textContent =
      "You're in a regular browser, so Farcaster sign-in can't run here. Open this Mini App inside Farcaster, or paste a Base wallet below.";
    err.hidden = false;
    $("open-farcaster").hidden = false;
    return;
  }
  signInBtn.disabled = true;
  signInBtn.textContent = "Waiting for Farcaster…";
  try {
    // The signature proves the Farcaster account; we never display or store it.
    await sdk.actions.signIn({ nonce: randomNonce() });
    signedIn = true;
    applyUser(await readContextUser());
    const farcasterWallet = await getFarcasterWallet();
    if (farcasterWallet) startJourney(farcasterWallet, "farcaster");
    else if (walletAddress) startJourney(walletAddress, walletSource || "verified");
    else {
      err.textContent = "Signed in, but no Farcaster wallet found — paste a Base wallet below to scan it.";
      err.hidden = false;
    }
  } catch {
    err.textContent = "Sign-in was cancelled or didn't go through. Tap the button to try again.";
    err.hidden = false;
  } finally {
    signInBtn.disabled = false;
    signInBtn.innerHTML = `<span class="fc-mark" aria-hidden="true">F</span><span>Sign in with Farcaster</span>`;
  }
}
signInBtn.addEventListener("click", () => void signIn());

function manualScan(inputId: string, errorId: string) {
  const input = $<HTMLInputElement>(inputId);
  const err = $(errorId);
  const address = input.value.trim();
  if (!ADDRESS_RE.test(address)) {
    err.textContent = "That doesn't look like a wallet address. Paste a full 0x… address (42 characters).";
    err.hidden = false;
    return;
  }
  err.hidden = true;
  startJourney(address, "manual");
}
$("manual-scan").addEventListener("click", () => manualScan("manual-wallet", "manual-error"));
$("manual-wallet").addEventListener("keydown", (e) => {
  if (e.key === "Enter") manualScan("manual-wallet", "manual-error");
});
$("check").addEventListener("click", () => manualScan("wallet", "error"));
$("wallet").addEventListener("keydown", (e) => {
  if (e.key === "Enter") manualScan("wallet", "error");
});

$("share").addEventListener("click", async () => {
  const d = onchainData;
  const text = d
    ? `My Year on Base 2026 🟦\n\n${d.total2026.toLocaleString("en-US")} outgoing transactions · busiest month ${MONTH_NAMES[d.busiestMonth]}${castsData?.available ? ` · ${castsData.baseCasts.length} casts about Base` : ""}.\n\nOne year. One Base. Check yours:`
    : "Your Year on Base 2026 begins with one sign-in 🟦\n\nOne year. One Base. Check your onchain card:";
  try {
    await sdk.actions.composeCast({ text, embeds: [APP_URL] });
  } catch {
    const url = `https://farcaster.xyz/~/compose?text=${encodeURIComponent(text)}&embeds[]=${encodeURIComponent(APP_URL)}`;
    window.open(url, "_blank", "noopener");
  }
});
$("add").addEventListener("click", async () => {
  try {
    await sdk.actions.addMiniApp();
    $("status").textContent = "Added — find YearOnBase in your Mini Apps.";
  } catch {
    $("status").textContent = inFarcaster
      ? "Couldn't add right now. Try again from the Mini App menu."
      : "Open this app inside Farcaster to add it to your Mini Apps.";
  }
});
$("finish").addEventListener("click", () => {
  show("outro");
  outroVideo.muted = !soundOn;
  outroVideo.currentTime = 0;
  outroVideo.play().catch(() => show("card"));
});

void initFarcaster();

/* ---------- THAT WAS YOUR 2026 poster carousel ---------- */
const POSTER_NAMES = ["Video", "Receipt", "Card", "Bento"];
let posterIndex = 0;
function posterMetrics() {
  const d = onchainData;
  const held = d ? d.memes.filter((m) => m.balance > 0n).length : 0;
  return {
    user: username ? `@${username}` : shortAddress(walletAddress || "0x0000000000000000000000000000000000000000"),
    wallet: walletAddress ? shortAddress(walletAddress) : "—",
    transactions: d?.available ? d.total2026.toLocaleString("en-US") : "—",
    posts: castsData?.available ? String(castsData.baseCasts.length) : "—",
    memes: d?.memesAvailable ? `${held}/${d.memes.length}` : "—",
    busiest: d?.available && d.total2026 > 0 ? MONTH_NAMES[d.busiestMonth] : "—",
    busiestCount: d ? d.months[d.busiestMonth] : 0,
    activeMonths: d?.available ? `${d.activeMonths}/12` : "—",
    balance: d?.available ? formatEth(d.balanceWei) : "—",
  };
}
function renderPosters() {
  const m = posterMetrics();
  const d = onchainData;
  const top = castsData?.topics[0];
  const topicsHtml = castsData?.available && castsData.baseCasts.length
    ? castsData.topics.map((t) => `
        <div class="rank-row"><span class="rank-name">${t.name}</span>
        <span class="rank-bar"><span style="width:${t.pct}%"></span></span>
        <span class="rank-pct">${t.pct}%</span></div>`).join("")
    : `<p class="poster-empty">Casts unavailable — sign in with Farcaster to fill this poster.</p>`;
  $("poster-video").innerHTML = `
    <p class="poster-kicker">FIRST, WHAT YOU SAID ABOUT BASE</p>
    <p class="poster-big">${top && castsData?.available && castsData.baseCasts.length
      ? `The word <b>${top.name}</b> took up <span class="giant-inline">${top.pct}%</span> of your posts`
      : "What you said about Base"}</p>
    <div class="poster-topics">${topicsHtml}</div>
    <div class="poster-base-mark"><span></span><span></span><span></span><span></span></div>`;
  const logRow = (label: string, value: string) =>
    `<div class="receipt-row"><span>${label}</span><span class="dots"></span><b>${value}</b></div>`;
  $("poster-receipt").innerHTML = `
    <div class="receipt">
      <p class="receipt-title">Base Receipt</p>
      ${fid ? `<p class="receipt-sub">FID ${fid}</p>` : ""}
      ${logRow("From", m.user)}
      ${logRow("To", "Base")}
      ${logRow("Period", "Jan 1 – Dec 31, 2026")}
      <p class="receipt-logs">LOGS</p>
      ${logRow("Days with a tx", "—")}
      ${logRow("Tokens traded", "—")}
      ${logRow("NFTs minted", "—")}
      ${logRow("Top memes held", m.memes)}
      ${logRow("Posts about Base", m.posts)}
      ${logRow("Contracts used", "—")}
      <div class="receipt-total"><span>Transactions</span><b>${m.transactions}</b></div>
      <div class="barcode" aria-hidden="true"></div>
      <p class="receipt-domain">yearonbase.vercel.app</p>
      <p class="receipt-note">— = not available from public data, never invented.</p>
    </div>`;
  const barRow = (label: string, value: string, pct: number) => `
    <div class="rank-row"><span class="rank-name">${label}</span>
    <span class="rank-bar"><span style="width:${Math.min(100, Math.max(0, pct))}%"></span></span>
    <span class="rank-pct">${value}</span></div>`;
  $("poster-card").innerHTML = `
    <p class="poster-kicker">YEAR ON BASE 2026</p>
    <img class="poster-pfp" src="${pfpUrl || "/assets/icon.png"}" alt="" />
    <p class="poster-user">${m.user}</p>
    <p class="poster-wallet">${m.wallet}</p>
    <div class="poster-topics">
      ${barRow("Transactions", m.transactions, d ? Math.min(100, d.total2026 / 8) : 0)}
      ${barRow("Posts about Base", m.posts, castsData?.available ? Math.min(100, castsData.baseCasts.length) : 0)}
      ${barRow("Days with a tx", "—", 0)}
      ${barRow("Contracts used", "—", 0)}
      ${barRow("Top memes held", m.memes, d ? (d.memes.filter((x) => x.balance > 0n).length / d.memes.length) * 100 : 0)}
    </div>
    <div class="poster-base-mark"><span></span><span></span><span></span><span></span></div>`;
  $("poster-bento").innerHTML = `
    <div class="bento-hero">
      <p>Your biggest month</p>
      <p class="bento-month">${m.busiest}</p>
      <p>${d && d.total2026 > 0 ? `${m.busiestCount} outgoing transactions` : "—"}</p>
    </div>
    <div class="bento-grid">
      <div><span>Transactions</span><b>${m.transactions}</b></div>
      <div><span>Posts about Base</span><b>${m.posts}</b></div>
      <div><span>Days with a tx</span><b>—</b></div>
      <div><span>Contracts used</span><b>—</b></div>
    </div>
    <div class="bento-memes">
      <div><span>Top memes held</span><b>${m.memes}</b></div>
      <img src="/assets/icon.png" alt="" />
    </div>
    <p class="poster-user small">${m.user} · Year on Base 2026</p>`;
  showPoster(posterIndex);
}
function showPoster(index: number, dir = 1) {
  posterIndex = (index + POSTER_NAMES.length) % POSTER_NAMES.length;
  const frame = document.querySelector<HTMLElement>(".poster-frame");
  if (frame && !reducedMotion()) {
    frame.classList.remove("slide-next", "slide-prev");
    void frame.offsetWidth;
    frame.classList.add(dir >= 0 ? "slide-next" : "slide-prev");
  }
  const ids = ["poster-video", "poster-receipt", "poster-card", "poster-bento"];
  ids.forEach((id, i) => {
    $(id).hidden = i !== posterIndex;
  });
  $("poster-name").textContent = POSTER_NAMES[posterIndex];
  document.querySelectorAll("#poster-dots span").forEach((dot, i) => {
    dot.classList.toggle("active", i === posterIndex);
  });
  $("poster-save").textContent = posterIndex === 0 ? "Save video" : "Save poster";
  $("poster-copy").hidden = posterIndex === 0;
}
$("poster-prev").addEventListener("click", () => showPoster(posterIndex - 1, -1));
$("poster-next").addEventListener("click", () => showPoster(posterIndex + 1, 1));
$("poster-data").addEventListener("click", () => show("card"));
$("replay").addEventListener("click", () => {
  journeyPlayedFor = "";
  show("said");
});
$("poster-finish").addEventListener("click", () => {
  show("outro");
  outroVideo.muted = !soundOn;
  outroVideo.currentTime = 0;
  outroVideo.play().catch(() => show("posters"));
});
$("poster-share").addEventListener("click", async () => {
  const m = posterMetrics();
  const text =
    `That was my 2026 on Base 🟦\n\n${m.transactions} outgoing transactions · ${m.posts} casts about Base · top memes held ${m.memes}.\n\nOne year. One Base. Check yours:`;
  try {
    await sdk.actions.composeCast({ text, embeds: [APP_URL] });
  } catch {
    const url = `https://farcaster.xyz/~/compose?text=${encodeURIComponent(text)}&embeds[]=${encodeURIComponent(APP_URL)}`;
    window.open(url, "_blank", "noopener");
  }
});

/* Poster PNG via canvas (same data as the DOM poster). */
function drawPosterCanvas(): HTMLCanvasElement {
  const m = posterMetrics();
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 1200;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, 1200);
  grad.addColorStop(0, "#4a97ff");
  grad.addColorStop(1, "#0052ff");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 900, 1200);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  const title = (text: string, y: number, size = 64) => {
    ctx.font = `bold ${size}px monospace`;
    ctx.fillText(text, 450, y);
  };
  const line = (label: string, value: string, y: number) => {
    ctx.font = "34px monospace";
    ctx.textAlign = "left";
    ctx.fillText(label, 110, y);
    ctx.textAlign = "right";
    ctx.font = "bold 38px monospace";
    ctx.fillText(value, 790, y);
    ctx.textAlign = "center";
  };
  if (posterIndex === 1) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(90, 70, 720, 1060);
    ctx.fillStyle = "#07133a";
    title("Base Receipt", 180, 58);
    if (fid) { ctx.font = "30px monospace"; ctx.fillText(`FID ${fid}`, 450, 230); }
    line("From", m.user, 310);
    line("To", "Base", 370);
    line("Period", "Jan 1 – Dec 31, 2026", 430);
    line("Days with a tx", "—", 530);
    line("Tokens traded", "—", 590);
    line("NFTs minted", "—", 650);
    line("Top memes held", m.memes, 710);
    line("Posts about Base", m.posts, 770);
    line("Contracts used", "—", 830);
    ctx.font = "bold 72px monospace";
    ctx.fillText(`Transactions ${m.transactions}`, 450, 960);
    ctx.font = "30px monospace";
    ctx.fillText("yearonbase.vercel.app", 450, 1060);
  } else if (posterIndex === 3) {
    ctx.fillStyle = "#ffc21c";
    ctx.fillRect(70, 70, 760, 340);
    ctx.fillStyle = "#07133a";
    title("Your biggest month", 170, 44);
    title(m.busiest, 290, 96);
    ctx.fillStyle = "#ffffff";
    line("Transactions", m.transactions, 560);
    line("Posts about Base", m.posts, 640);
    line("Days with a tx", "—", 720);
    line("Contracts used", "—", 800);
    line("Top memes held", m.memes, 880);
    title(`${m.user} · 2026`, 1040, 40);
  } else {
    title("YEAR ON BASE", 180, 84);
    title("2026", 290, 110);
    ctx.font = "bold 44px monospace";
    ctx.fillText(m.user, 450, 420);
    ctx.font = "34px monospace";
    ctx.fillText(m.wallet, 450, 480);
    line("Transactions", m.transactions, 620);
    line("Posts about Base", m.posts, 700);
    line("Days with a tx", "—", 780);
    line("Contracts used", "—", 860);
    line("Top memes held", m.memes, 940);
    ctx.font = "30px monospace";
    ctx.fillText("yearonbase.vercel.app", 450, 1080);
  }
  return canvas;
}
function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
$("poster-save").addEventListener("click", () => {
  if (posterIndex === 0) {
    const a = document.createElement("a");
    a.href = "/assets/intro.mp4";
    a.download = "yearonbase-intro.mp4";
    a.click();
    $("poster-status").textContent = "Saving the intro video…";
    return;
  }
  drawPosterCanvas().toBlob((blob) => {
    if (blob) {
      downloadBlob(blob, `yearonbase-2026-${POSTER_NAMES[posterIndex].toLowerCase()}.png`);
      $("poster-status").textContent = "Poster saved as PNG.";
    }
  }, "image/png");
});
$("poster-copy").addEventListener("click", async () => {
  const canvas = drawPosterCanvas();
  try {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("no blob");
    await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
    $("poster-status").textContent = "Poster copied — paste it anywhere.";
  } catch {
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, `yearonbase-2026-${POSTER_NAMES[posterIndex].toLowerCase()}.png`);
    }, "image/png");
    $("poster-status").textContent = "Copy isn't supported here — poster downloaded instead.";
  }
});
renderPosters();
