// Generates the two cards that depend on live GitHub data:
//   assets/contributions-card.svg   - contribution heatmap in the terminal theme
//   assets/projects-header.svg      - section banner
//   assets/projects/<repo>.svg      - one card per pinned repo, with a thumbnail
// ...and rewrites the project grid inside README.md (between the PROJECTS markers).
//
// Usage (CI):    GH_TOKEN=... GH_USER=shrabontiii25 node scripts/generate-dynamic.mjs
// Local preview: node scripts/generate-dynamic.mjs --demo     (fake data, no token needed)
//
// Thumbnails, in order of preference:
//   1. assets/thumbs/<repo>.png|jpg|webp  - drop a file here to override anything
//   2. the repo's custom social preview   - Repo > Settings > Social preview > Upload an image
//   3. a generated terminal-style placeholder
import fs from "node:fs";
import { USER, C, esc, typed, chipSvg, frame, footer } from "./lib.mjs";

// ---------- config ----------
const MAX_PROJECTS = 6;
// Leave empty to show whatever you have pinned on your GitHub profile.
// Or force a list, e.g. ["shrabontiii25/game-js", "shrabontiii25/game-haskell"].
const REPOS = [];
// Set true to fall back to GitHub's auto-generated social card instead of the placeholder.
const USE_GENERATED_PREVIEW = false;

const ROOT = new URL("../", import.meta.url);
const asset = (p) => new URL(`assets/${p}`, ROOT);
const attr = (s) => esc(s).replace(/"/g, "&quot;");
const compact = (n) => (n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "k" : String(n));

// ============================================================================
//  data
// ============================================================================
const REPO_FIELDS = `name nameWithOwner url description stargazerCount forkCount
  primaryLanguage { name } openGraphImageUrl usesCustomOpenGraphImage`;

async function gql(query) {
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
  if (!token) throw new Error("No GH_TOKEN / GITHUB_TOKEN set. Use --demo for a local preview.");
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "profile-readme-generator" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(30000),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.errors) throw new Error(`GitHub GraphQL failed (${res.status}): ${JSON.stringify(json.errors || json.message)}`);
  return json.data;
}

// fetch full details for a list of "owner/name" strings
async function fetchRepos(list) {
  const q = list.map((r, i) => {
    const [o, n] = r.split("/");
    return `r${i}: repository(owner: ${JSON.stringify(o)}, name: ${JSON.stringify(n)}) { ${REPO_FIELDS} }`;
  }).join("\n");
  const d = await gql(`{ ${q} }`);
  const found = list.map((_, i) => d[`r${i}`]).filter(Boolean);
  if (found.length < list.length) console.warn(`  ! only ${found.length}/${list.length} repos were readable with this token`);
  return found;
}

// Fallback: the Actions token sometimes gets an empty pinnedItems list back, so read the pins
// off the public profile page instead (same repos, same order as on your profile).
async function scrapePinned() {
  try {
    const res = await fetch(`https://github.com/${USER}`, { headers: { "User-Agent": "profile-readme-generator" }, signal: AbortSignal.timeout(20000) });
    if (!res.ok) return [];
    const html = await res.text();
    const start = html.indexOf("js-pinned-items-reorder-container");
    if (start < 0) return [];
    const end = html.indexOf("js-yearly-contributions", start);
    const seg = html.slice(start, end > start ? end : start + 80000);
    const names = [...seg.matchAll(/<a[^>]*href="\/([^\/"?#]+)\/([^\/"?#]+)"[^>]*>\s*<span[^>]*class="repo"/g)].map((m) => `${m[1]}/${m[2]}`);
    return [...new Set(names)];
  } catch (e) { console.warn(`  ! profile page fetch failed (${e.message})`); return []; }
}

async function fetchData() {
  const login = JSON.stringify(USER);
  const data = await gql(`{
    cal: user(login: ${login}) {
      contributionsCollection { contributionCalendar {
        totalContributions
        weeks { contributionDays { date weekday contributionCount contributionLevel } }
      } }
    }
    pinned: user(login: ${login}) { pinnedItems(first: 6, types: REPOSITORY) { nodes { ... on Repository { ${REPO_FIELDS} } } } }
  }`);

  let repos;
  if (REPOS.length) {
    repos = await fetchRepos(REPOS);
  } else {
    repos = data.pinned.pinnedItems.nodes.filter(Boolean);
    console.log(`pinnedItems returned ${repos.length} repos`);
    if (!repos.length) {
      const names = await scrapePinned();
      console.log(`profile page lists ${names.length} pinned repos${names.length ? ": " + names.join(", ") : ""}`);
      if (names.length) repos = await fetchRepos(names.slice(0, MAX_PROJECTS));
    }
  }
  return { calendar: data.cal.contributionsCollection.contributionCalendar, repos: repos.slice(0, MAX_PROJECTS) };
}

function demoData() {
  let s = 7;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const today = new Date();
  const start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - 7 * 52 - today.getUTCDay()));
  const weeks = [];
  let total = 0;
  for (let w = 0; w < 53; w++) {
    const contributionDays = [];
    for (let d = 0; d < 7; d++) {
      const dt = new Date(start.getTime() + (w * 7 + d) * 864e5);
      if (dt > today) break;
      const busy = Math.sin(w / 6) * 0.35 + 0.35 + (w > 40 ? 0.25 : 0);
      const c = rnd() < busy && d % 7 !== 0 ? Math.floor(rnd() * rnd() * 14) : 0;
      total += c;
      const q = c === 0 ? 0 : c < 3 ? 1 : c < 6 ? 2 : c < 10 ? 3 : 4;
      contributionDays.push({ date: dt.toISOString().slice(0, 10), weekday: d, contributionCount: c,
        contributionLevel: ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"][q] });
    }
    weeks.push({ contributionDays });
  }
  const repo = (name, description, lang, stars, forks) => ({
    name, nameWithOwner: `${USER}/${name}`, url: `https://github.com/${USER}/${name}`, description,
    stargazerCount: stars, forkCount: forks, primaryLanguage: lang ? { name: lang } : null,
    openGraphImageUrl: "", usesCustomOpenGraphImage: false,
  });
  return {
    calendar: { totalContributions: total, weeks },
    repos: [
      repo("solar-forecasting", "Short-term solar irradiance forecasting with gradient boosting and a small LSTM baseline, evaluated on three years of local sensor data.", "Python", 12, 3),
      repo("game-js", "A browser game built with vanilla JavaScript and canvas", "JavaScript", 4, 0),
      repo("game-haskell", "Terminal game written in Haskell", "Haskell", 0, 0),
      repo("portfolio", null, "TypeScript", 1500, 21),
    ],
  };
}

// ============================================================================
//  contribution graph
// ============================================================================
const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
const CELL = ["#0c2418", "#0a4a30", C.blue, C.cyan, C.green];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function streaks(days) {
  let longest = 0, run = 0;
  for (const d of days) { run = d.count > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
  // current streak: today may simply not have a contribution yet, so don't let it break the streak
  let i = days.length - 1;
  if (i >= 0 && days[i].count === 0) i--;
  let current = 0;
  for (; i >= 0 && days[i].count > 0; i--) current++;
  return { current, longest };
}

function renderContributions(cal) {
  const weeks = cal.weeks;
  const n = weeks.length;
  const X0 = 92, Y0 = 112;                         // grid starts right after the Mon/Wed/Fri labels
  const pitch = Math.min(15, (852 - X0 + 3) / n);   // and stretches to the card's right margin
  const size = pitch - 3;
  const H = 344;

  const days = weeks.flatMap((w) => w.contributionDays.map((d) => ({ count: d.contributionCount })));
  const { current, longest } = streaks(days);

  let cols = "";
  weeks.forEach((w, i) => {
    const t = (1.0 + i * 0.035).toFixed(2);
    const rects = w.contributionDays.map((d) => {
      const lv = LEVEL[d.contributionLevel] ?? 0;
      const x = +(X0 + i * pitch).toFixed(1), y = +(Y0 + d.weekday * pitch).toFixed(1);
      return `<rect x="${x}" y="${y}" width="${size.toFixed(1)}" height="${size.toFixed(1)}" rx="2" fill="${CELL[lv]}"${lv === 4 ? ' filter="url(#glow)"' : ""}/>`;
    }).join("");
    cols += `\n  <g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${t}s" dur="0.25s" fill="freeze"/>${rects}</g>`;
  });

  // month labels (skip ones that would collide with the previous label)
  let months = "", prev = -1, lastCol = -10;
  weeks.forEach((w, i) => {
    const m = new Date(w.contributionDays[0].date + "T00:00:00Z").getUTCMonth();
    if (m !== prev && i - lastCol >= 3 && i <= n - 2) {
      months += `<text x="${(X0 + i * pitch).toFixed(1)}" y="${Y0 - 9}" class="mini">${MONTHS[m]}</text>`;
      lastCol = i;
    }
    prev = m;
  });
  const dayLabels = [["Mon", 1], ["Wed", 3], ["Fri", 5]]
    .map(([t, r]) => `<text x="48" y="${(Y0 + r * pitch + size - 1).toFixed(1)}" class="mini">${t}</text>`).join("");

  const endT = 1.0 + n * 0.035 + 0.6;
  const stat = (x, value, label) => `<text x="${x}" y="246" class="stat">${value}</text><text x="${x}" y="264" class="tiny">${label}</text>`;
  const lx = 852 - 40 - 5 * 14;
  const legend = `<text x="${lx - 6}" y="254" text-anchor="end" class="mini">LESS</text>
    ${CELL.map((c, i) => `<rect x="${lx + i * 14}" y="244" width="11" height="11" rx="2" fill="${c}"${i === 4 ? ' filter="url(#glow)"' : ""}/>`).join("")}
    <text x="852" y="254" text-anchor="end" class="mini">MORE</text>`;

  const total = cal.totalContributions;
  const body = `  <style>.mini{font-size:10px;letter-spacing:1px;fill:#4f7a68}.stat{font-size:24px;font-weight:700;fill:${C.green}}</style>
  ${typed(`root@${USER}:~$ git log --author=${USER} --since="1 year ago"`, 48, 52, "head", 0.2, 0.04, 15, 1)}
  <g>${dayLabels}${months}</g>${cols}
  <g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${endT.toFixed(2)}s" dur="0.5s" fill="freeze"/>
    ${stat(48, total.toLocaleString("en-US"), "CONTRIBUTIONS / LAST YEAR")}
    ${stat(290, current, "CURRENT STREAK (DAYS)")}
    ${stat(500, longest, "LONGEST STREAK (DAYS)")}
    ${legend}
  </g>`;

  return frame({
    H,
    label: `Contribution graph: ${total} contributions in the last year. Current streak ${current} days, longest streak ${longest} days.`,
    body,
    footer: footer(H, endT + 0.4, "LAST 365 DAYS", "[ SYNCED ]"),
  });
}

// ============================================================================
//  projects
// ============================================================================
function wrap(text, width, maxLines) {
  const words = String(text || "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const lines = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length <= width) cur = (cur + " " + w).trim();
    else { if (cur) lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = kept[maxLines - 1].slice(0, width - 1).replace(/[\s,.;:-]+$/, "") + "…";
    return kept;
  }
  return lines;
}

const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const mimeOf = (b) => (b[0] === 0x89 && b[1] === 0x50 ? "image/png" : b[0] === 0xff && b[1] === 0xd8 ? "image/jpeg" : b.slice(8, 12).toString() === "WEBP" ? "image/webp" : null);

// returns a data: URI string, or null -> caller draws the placeholder
async function loadThumb(repo) {
  let buf = null;
  for (const ext of ["png", "jpg", "jpeg", "webp"]) {
    const f = asset(`thumbs/${repo.name}.${ext}`);
    if (fs.existsSync(f)) { buf = fs.readFileSync(f); break; }
  }
  if (!buf && (repo.usesCustomOpenGraphImage || USE_GENERATED_PREVIEW) && repo.openGraphImageUrl) {
    try {
      const res = await fetch(repo.openGraphImageUrl, { signal: AbortSignal.timeout(20000) });
      if (res.ok && (res.headers.get("content-type") || "").startsWith("image/")) buf = Buffer.from(await res.arrayBuffer());
      else console.warn(`  ! ${repo.name}: preview fetch returned ${res.status}`);
    } catch (e) { console.warn(`  ! ${repo.name}: preview fetch failed (${e.message})`); }
  }
  if (!buf) return null;
  try {
    // shrink to 2x the slot size so the SVG stays small (needs `npm i sharp`; optional)
    const sharp = (await import("sharp")).default;
    const out = await sharp(buf).resize(816, 380, { fit: "cover", position: "centre" }).jpeg({ quality: 80, mozjpeg: true }).toBuffer();
    return `data:image/jpeg;base64,${out.toString("base64")}`;
  } catch {
    const mime = mimeOf(buf);
    if (mime && buf.length <= 450_000) return `data:${mime};base64,${buf.toString("base64")}`;
    console.warn(`  ! ${repo.name}: image is large and sharp isn't installed, using placeholder`);
    return null;
  }
}

// terminal-style stand-in: faux code lines + language tag
function placeholder(repo, x, y, w, h) {
  let s = hash(repo.name);
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  let out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#04100b"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#grid)"/>`;
  out += `<line x1="${x + 34}" y1="${y + 10}" x2="${x + 34}" y2="${y + h - 10}" stroke="${C.green}" stroke-opacity="0.15"/>`;
  let indent = 0;
  for (let i = 0; i < 9; i++) {
    const ly = y + 22 + i * 17;
    indent = Math.max(0, Math.min(3, indent + (rnd() < 0.4 ? 1 : rnd() < 0.5 ? -1 : 0)));
    const lw = 40 + Math.floor(rnd() * 190);
    const hot = rnd() < 0.18;
    out += `<rect x="${x + 14}" y="${ly}" width="10" height="5" rx="1" fill="${C.green}" fill-opacity="0.12"/>`;
    out += `<rect x="${x + 46 + indent * 16}" y="${ly}" width="${lw}" height="5" rx="2" fill="${hot ? C.green : C.cyan}" fill-opacity="${hot ? 0.8 : 0.2 + rnd() * 0.25}"${hot ? ' filter="url(#glow)"' : ""}/>`;
  }
  if (repo.primaryLanguage) out += `<text x="${x + w - 14}" y="${y + h - 14}" text-anchor="end" class="tiny" fill-opacity="0.9">${esc(repo.primaryLanguage.name.toUpperCase())}</text>`;
  return out;
}

const star = (cx, cy, r = 6) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r * 0.45 : r;
    return `${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`;
  });
  return `<polygon points="${pts.join(" ")}" fill="none" stroke="${C.green}" stroke-width="1.3" stroke-linejoin="round"/>`;
};
const fork = (x, y) => `<g fill="none" stroke="${C.green}" stroke-width="1.4" stroke-linecap="round">
    <circle cx="${x + 3}" cy="${y + 2.5}" r="2"/><circle cx="${x + 9}" cy="${y + 2.5}" r="2"/><circle cx="${x + 6}" cy="${y + 11}" r="2"/>
    <path d="M${x + 3} ${y + 4.5}V${y + 6}Q${x + 3} ${y + 8} ${x + 6} ${y + 8}Q${x + 9} ${y + 8} ${x + 9} ${y + 6}V${y + 4.5}M${x + 6} ${y + 8}V${y + 9}"/></g>`;

function projectCard(repo, idx, total, thumb) {
  const W = 440, H = 344, k = 18;
  const card = `M0 0H${W - k}L${W} ${k}V${H}H${k}L0 ${H - k}Z`;
  const TX = 16, TY = 46, TW = 408, TH = 190, tk = 10;
  const tpoly = `${TX},${TY} ${TX + TW - tk},${TY} ${TX + TW},${TY + tk} ${TX + TW},${TY + TH} ${TX + tk},${TY + TH} ${TX},${TY + TH - tk}`;
  const name = repo.name.length > 32 ? repo.name.slice(0, 31) + "…" : repo.name;

  const desc = wrap(repo.description || "no description yet", 48, 2)
    .map((l, i) => `<text x="16" y="${262 + i * 18}" class="dim">// ${esc(l)}</text>`).join("\n  ");

  let x = 16, chips = "";
  const CY = 292;
  if (repo.primaryLanguage) { const c = chipSvg(x, CY, repo.primaryLanguage.name, "1.4"); chips += c.svg; x += c.w + 10; }
  const stats = `<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="1.6s" dur="0.4s" fill="freeze"/>
    ${star(W - 16 - 8 - 40 - 52, CY + 13.5)}<text x="${W - 16 - 40 - 52 + 6}" y="${CY + 18}" class="chipt">${compact(repo.stargazerCount)}</text>
    ${fork(W - 16 - 40 + 0, CY + 8)}<text x="${W - 16 - 40 + 18}" y="${CY + 18}" class="chipt">${compact(repo.forkCount)}</text></g>`;

  const image = thumb
    ? `<image x="${TX}" y="${TY}" width="${TW}" height="${TH}" preserveAspectRatio="xMidYMid slice" href="${thumb}"/>`
    : placeholder(repo, TX, TY, TW, TH);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${attr(`${repo.name}: ${repo.description || "no description"}`)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#020806"/><stop offset="0.6" stop-color="#04110b"/><stop offset="1" stop-color="#06170f"/></linearGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset="0.5" stop-color="${C.cyan}" stop-opacity="0.12"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></linearGradient>
    <linearGradient id="edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.green}"/><stop offset="0.55" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.blue}"/></linearGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0.6" stop-color="#04110b" stop-opacity="0"/><stop offset="1" stop-color="#04110b" stop-opacity="0.55"/></linearGradient>
    <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="${C.cyan}" stroke-opacity="0.05"/></pattern>
    <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1.4" fill="#000" fill-opacity="0.28"/></pattern>
    <clipPath id="card"><path d="${card}"/></clipPath>
    <clipPath id="thumb"><polygon points="${tpoly}"/></clipPath>
    <filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <style>
      text { font-family: 'SF Mono','Fira Code',Consolas,'Courier New',monospace; }
      .tiny  { font-size: 11px; letter-spacing: 2px; fill: #4f7a68; }
      .head  { font-size: 15px; letter-spacing: 1px; fill: ${C.green}; }
      .dim   { font-size: 13px; fill: #7fb7a2; }
      .chipt { font-size: 12px; letter-spacing: 0.4px; fill: ${C.ink}; }
      @keyframes sweep  { from { transform: translateY(-80px) } to { transform: translateY(${H + 20}px) } }
      @keyframes drawin { from { stroke-dashoffset: 160 } to { stroke-dashoffset: 0 } }
      @keyframes travel { from { stroke-dashoffset: 0 } to { stroke-dashoffset: -1000 } }
      @keyframes edgeglow { 0%,100% { stroke-opacity: .35 } 50% { stroke-opacity: .8 } }
      .beam   { animation: sweep 3.5s ease-in-out 0.3s 1 both; }
      .corner { stroke-dasharray: 160; animation: drawin 1.2s ease-out both; }
      .edge   { animation: edgeglow 4s ease-in-out infinite; }
      .runA   { stroke-dasharray: 130 870; animation: travel 8s linear infinite; }
      .runAt  { stroke-dasharray: 260 740; animation: travel 8s linear infinite; }
      .chip   { animation: edgeglow 3.5s ease-in-out infinite; }
    </style>
  </defs>

  <g clip-path="url(#card)">
    <rect width="${W}" height="${H}" fill="url(#bg)"/><rect width="${W}" height="${H}" fill="url(#grid)"/>
    <rect width="${W}" height="${H}" fill="url(#scan)" opacity="0.5"/>
    <rect class="beam" x="0" y="0" width="${W}" height="80" fill="url(#beam)"/>
  </g>

  <path class="edge" d="${card}" fill="none" stroke="url(#edge)" stroke-width="1.5"/>
  <path class="runAt" d="${card}" pathLength="1000" fill="none" stroke="${C.green}" stroke-opacity="0.25" stroke-width="2" stroke-linecap="round"/>
  <path class="runA" d="${card}" pathLength="1000" fill="none" stroke="${C.green}" stroke-width="2.4" stroke-linecap="round" filter="url(#glow)"/>
  <g stroke="${C.green}" stroke-width="3" stroke-linecap="round"><path d="M${W - k + 2} 1.5L${W - 1.5} ${k - 2}"/><path d="M1.5 ${H - k + 2}L${k - 2} ${H - 1.5}"/></g>
  <rect x="${k + 8}" y="0" width="52" height="3" fill="${C.green}"/><rect x="${W - k - 60}" y="${H - 3}" width="52" height="3" fill="${C.green}"/>

  ${typed("> " + name, 16, 30, "head", 0.2, 0.04, 15, 1)}
  <text x="${W - 16}" y="30" text-anchor="end" class="tiny">[ ${String(idx + 1).padStart(2, "0")}/${String(total).padStart(2, "0")} ]</text>

  <g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="0.6s" dur="0.7s" fill="freeze"/>
    <g clip-path="url(#thumb)">
      ${image}
      <rect x="${TX}" y="${TY}" width="${TW}" height="${TH}" fill="url(#scan)" opacity="0.45"/>
      <rect x="${TX}" y="${TY}" width="${TW}" height="${TH}" fill="url(#fade)"/>
    </g>
    <polygon points="${tpoly}" fill="none" stroke="${C.green}" stroke-opacity="0.45" class="chip"/>
  </g>

  <g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="1.1s" dur="0.5s" fill="freeze"/>
  ${desc}
  </g>
  ${chips}
  ${stats}
</svg>
`;
}

function projectsHeader(count) {
  const H = 84;
  const status = `${count} PINNED  [ SYNCED ]`;
  return frame({
    H,
    label: `Projects: ${count} pinned repositories`,
    body: `  ${typed(`root@${USER}:~$ ls ~/projects --pinned`, 48, 52, "head", 0.2, 0.04, 15, 1)}
  <g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="1.6s" dur="0.5s" fill="freeze"/>
    <circle class="dot" cx="${Math.round(852 - status.length * 8.6 - 14)}" cy="48" r="4" fill="${C.green}"/>
    <text x="852" y="52" text-anchor="end" class="tiny"><tspan fill="${C.green}">${count} PINNED</tspan>  [ SYNCED ]</text>
  </g>`,
    footer: "",
  });
}

function projectsHtml(repos) {
  if (!repos.length) return `<p align="center"><i>Pin some repositories on your GitHub profile and they will show up here.</i></p>`;
  const cell = (r) => r
    ? `    <td width="50%" align="center"><a href="${attr(r.url)}"><img src="./assets/projects/${attr(r.name)}.svg" alt="${attr(r.name + (r.description ? " - " + r.description : ""))}" width="100%" /></a></td>`
    : `    <td width="50%"></td>`;
  let rows = "";
  for (let i = 0; i < repos.length; i += 2) rows += `  <tr>\n${cell(repos[i])}\n${cell(repos[i + 1])}\n  </tr>\n`;
  return `<p align="center">\n  <img src="./assets/projects-header.svg" alt="Projects: pinned repositories" width="900" />\n</p>\n\n<table align="center" width="100%">\n${rows}</table>`;
}

function updateReadme(html) {
  const file = new URL("README.md", ROOT);
  const src = fs.readFileSync(file, "utf8");
  const re = /<!-- PROJECTS:START -->[\s\S]*?<!-- PROJECTS:END -->/;
  const block = `<!-- PROJECTS:START -->\n${html}\n<!-- PROJECTS:END -->`;
  if (re.test(src)) return fs.writeFileSync(file, src.replace(re, () => block));
  // No markers yet (e.g. an older README): add the section at the end instead of failing.
  console.warn("README.md has no PROJECTS markers - adding the projects section at the end.");
  fs.writeFileSync(file, src.replace(/\s*$/, "\n\n") + block + "\n");
}

// ============================================================================
//  main
// ============================================================================
const demo = process.argv.includes("--demo");
const { calendar, repos } = demo ? demoData() : await fetchData();
fs.mkdirSync(asset("projects/"), { recursive: true });

fs.writeFileSync(asset("contributions-card.svg"), renderContributions(calendar));
console.log(`contributions-card.svg  (${calendar.totalContributions} contributions)`);

const keep = new Set();
for (const [i, repo] of repos.entries()) {
  const thumb = await loadThumb(repo);
  fs.writeFileSync(asset(`projects/${repo.name}.svg`), projectCard(repo, i, repos.length, thumb));
  keep.add(`${repo.name}.svg`);
  console.log(`projects/${repo.name}.svg  (${thumb ? "thumbnail" : "placeholder"})`);
}
for (const f of fs.readdirSync(asset("projects/"))) if (!keep.has(f)) fs.rmSync(asset(`projects/${f}`)); // un-pinned repos

fs.writeFileSync(asset("projects-header.svg"), projectsHeader(repos.length));
updateReadme(projectsHtml(repos));
console.log(`README.md projects block updated (${repos.length} repos)`);
