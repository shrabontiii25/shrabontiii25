// Shared helpers for the terminal-style SVG cards (profile, stack, contributions, projects).
// Nothing in here touches the network or the filesystem.

export const USER = process.env.GH_USER || "shrabontiii25";

// ---------- palette ----------
export const C = { green: "#00ff9c", cyan: "#12c97f", mag: "#7dffc8", blue: "#088f58", ink: "#d7fbe9" };

export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const f1 = (n) => n.toFixed(1);

// ---------- typewriter (SMIL clip rect that grows in discrete steps) ----------
let clipN = 0;
export function typed(str, x, y, cls, start, per, fs, ls = 0, extra = "") {
  const id = `tw${clipN++}`;
  const n = [...str].length;
  const cw = fs * 0.6 + ls;
  const vals = Array.from({ length: n + 1 }, (_, i) => Math.ceil(i * cw + (i === n ? 12 : 0))).join(";");
  return `<clipPath id="${id}"><rect x="${x - 4}" y="${y - fs * 1.1}" width="0" height="${fs * 1.5}">
      <animate attributeName="width" values="${vals}" calcMode="discrete" begin="${start}s" dur="${(n * per).toFixed(2)}s" fill="freeze"/>
    </rect></clipPath>
  <text x="${x}" y="${y}" class="${cls}" clip-path="url(#${id})" ${extra}>${esc(str)}</text>`;
}

export const CHIP_W = (t) => Math.ceil(34 + [...t].length * 7.8);
export const chipSvg = (x, y, text, begin) => {
  const w = CHIP_W(text), k = 7, CH = 28;
  return {
    w,
    svg: `
  <g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${begin}s" dur="0.3s" fill="freeze"/>
    <polygon points="${x},${y} ${x + w - k},${y} ${x + w},${y + k} ${x + w},${y + CH} ${x + k},${y + CH} ${x},${y + CH - k}" fill="#07150e" stroke="${C.green}" stroke-opacity="0.45" class="chip"/>
    <rect x="${x + 11}" y="${y + CH / 2 - 2.5}" width="5" height="5" fill="${C.green}"/>
    <text x="${x + 23}" y="${y + 18.5}" class="chipt">${esc(text)}</text>
  </g>`,
  };
};

export function frame({ H, label, body, footer }) {
  const W = 900;
  const card = `M0 0H874L900 26V${H}H26L0 ${H - 26}Z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#020806"/><stop offset="0.6" stop-color="#04110b"/><stop offset="1" stop-color="#06170f"/>
    </linearGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset="0.5" stop-color="${C.cyan}" stop-opacity="0.12"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="edge" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.green}"/><stop offset="0.55" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.blue}"/>
    </linearGradient>
    <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="${C.cyan}" stroke-opacity="0.05"/></pattern>
    <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1.4" fill="#000" fill-opacity="0.28"/></pattern>
    <clipPath id="card"><path d="${card}"/></clipPath>
    <filter id="glow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="1.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <style>
      text { font-family: 'SF Mono','Fira Code',Consolas,'Courier New',monospace; }
      .tiny  { font-size: 11px; letter-spacing: 2px; fill: #4f7a68; }
      .prompt{ font-size: 13px; letter-spacing: 1px; fill: ${C.green}; }
      .head  { font-size: 15px; letter-spacing: 1px; fill: ${C.green}; }
      .desc  { font-size: 13px; fill: ${C.cyan}; }
      .chipt { font-size: 12px; letter-spacing: 0.4px; fill: ${C.ink}; }
      @keyframes blinkc { 0%,49% { opacity: 1 } 50%,100% { opacity: 0 } }
      @keyframes sweep  { from { transform: translateY(-80px) } to { transform: translateY(${H + 20}px) } }
      @keyframes drawin { from { stroke-dashoffset: 160 } to { stroke-dashoffset: 0 } }
      @keyframes travel { from { stroke-dashoffset: 0 } to { stroke-dashoffset: -1000 } }
      @keyframes edgeglow { 0%,100% { stroke-opacity: .35 } 50% { stroke-opacity: .8 } }
      .cursor { animation: blinkc 1.1s steps(1) infinite; }
      .dot    { animation: blinkc 1.6s steps(1) infinite; }
      .beam   { animation: sweep 3.5s ease-in-out 0.3s 1 both; }
      .corner { stroke-dasharray: 160; animation: drawin 1.2s ease-out both; }
      .edge   { animation: edgeglow 4s ease-in-out infinite; }
      .runA   { stroke-dasharray: 130 870; animation: travel 8s linear infinite; }
      .runAt  { stroke-dasharray: 260 740; animation: travel 8s linear infinite; }
      .chip   { animation: edgeglow 3.5s ease-in-out infinite; }
    </style>
  </defs>

  <g clip-path="url(#card)">
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    <rect width="${W}" height="${H}" fill="url(#grid)"/>
    <rect width="${W}" height="${H}" fill="url(#scan)" opacity="0.5"/>
    <rect class="beam" x="0" y="0" width="${W}" height="80" fill="url(#beam)"/>
  </g>

  <path class="edge" d="${card}" fill="none" stroke="url(#edge)" stroke-width="1.5"/>
  <path class="runAt" d="${card}" pathLength="1000" fill="none" stroke="${C.green}" stroke-opacity="0.25" stroke-width="2" stroke-linecap="round"/>
  <path class="runA" d="${card}" pathLength="1000" fill="none" stroke="${C.green}" stroke-width="2.4" stroke-linecap="round" filter="url(#glow)"/>
  <g stroke="${C.green}" stroke-width="3" stroke-linecap="round">
    <path d="M872 1.5L898.5 28"/><path d="M1.5 ${H - 28}L28 ${H - 1.5}"/>
  </g>
  <rect x="64" y="0" width="86" height="3" fill="${C.green}"/>
  <rect x="750" y="${H - 3}" width="86" height="3" fill="${C.green}"/>
  <g stroke="${C.cyan}" stroke-width="2" fill="none">
    <path class="corner" d="M14 38V14H38"/>
    <path class="corner" d="M862 ${H - 14}H886V${H - 38}"/>
  </g>
${body}
${footer}
</svg>
`;
}

// bottom prompt + cursor + status, shared by every panel
export function footer(H, endT, statusLeft, statusRight) {
  const prompt = `root@${USER}:~$`;
  const promptW = [...prompt].length * (11 * 0.6 + 2);
  const status = `${statusLeft}  ${statusRight}`;
  return `  <line x1="48" y1="${H - 62}" x2="852" y2="${H - 62}" stroke="${C.green}" stroke-opacity="0.2"/>
  ${typed(prompt, 48, H - 24, "tiny", endT, 0.04, 11, 2)}
  <g opacity="0"><set attributeName="opacity" to="1" begin="${(endT + 0.7).toFixed(2)}s" fill="freeze"/>
    <rect class="cursor" x="${Math.round(48 + promptW + 6)}" y="${H - 35}" width="9" height="14" fill="${C.green}"/>
  </g>
  <g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${endT}s" dur="0.6s" fill="freeze"/>
    <circle class="dot" cx="${Math.round(852 - status.length * 8.6 - 14)}" cy="${H - 28}" r="4" fill="${C.green}"/>
    <text x="852" y="${H - 24}" text-anchor="end" class="tiny"><tspan fill="${C.green}">${statusLeft}</tspan>  ${statusRight}</text>
  </g>`;
}
