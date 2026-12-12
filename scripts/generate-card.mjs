// Generates assets/profile-card.svg (animated terminal-style profile card).
// Usage: node scripts/generate-card.mjs
// Reads scripts/avatar.jpg (the phosphor-recoloured avatar) and embeds it in the SVG.
import fs from "node:fs";

const USER = process.env.GH_USER || "shrabontiii25";

const PROFILE = {
  name: "Shrabonti",
  role: "Software Engineer",
  school: "CS student @ Monash University Malaysia",
  location: "Malaysia",
  linkedin: "in/shrabonti-m-134632302",
  email: "shrabonti1506@gmail.com",
};

const AVATAR = fs.readFileSync(new URL("./avatar.jpg", import.meta.url)).toString("base64");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Typewriter: a clip rect grows in discrete steps (SMIL), revealing the text one character at a time.
let clipN = 0;
function typed(str, x, y, cls, start, per, fs, ls = 0, extra = "") {
  const id = `tw${clipN++}`;
  const n = [...str].length;
  const cw = fs * 0.6 + ls;
  const vals = Array.from({ length: n + 1 }, (_, i) => Math.ceil(i * cw + (i === n ? 12 : 0))).join(";");
  return `<clipPath id="${id}"><rect x="${x - 4}" y="${y - fs * 1.1}" width="0" height="${fs * 1.5}">
      <animate attributeName="width" values="${vals}" calcMode="discrete" begin="${start}s" dur="${(n * per).toFixed(2)}s" fill="freeze"/>
    </rect></clipPath>
  <text x="${x}" y="${y}" class="${cls}" clip-path="url(#${id})" ${extra}>${esc(str)}</text>`;
}

function render() {
  const W = 900, H = 384;
  const cx = 738, cy = 168, R = 104;

  // Avatar: the 368px source shows a circle of radius 172 -> scale it into radius R.
  const S = R / 172;
  const map = (x, y) => [cx + (x - 184) * S, cy + (y - 184) * S];

  // Eyelids (coordinates are in the 368px source image). They close from the top for a natural blink.
  const lid = (x, y, rx, ry) => {
    const [px, py] = map(x, y);
    const a = rx * S, b = ry * S;
    return `<g class="blink">
      <ellipse cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" rx="${(a + 1).toFixed(2)}" ry="${(b + 1).toFixed(2)}" fill="#2bde95" filter="url(#soft)"/>
      <path d="M${(px - a).toFixed(2)} ${(py - b * 0.1).toFixed(2)} Q${px.toFixed(2)} ${(py + b * 1.0).toFixed(2)} ${(px + a).toFixed(2)} ${(py - b * 0.1).toFixed(2)}" fill="none" stroke="#003a22" stroke-width="1.5" stroke-linecap="round"/>
    </g>`;
  };
  const lids = lid(103.8, 130, 11, 9) + lid(153, 133.2, 18.5, 8);

  const ticks = [0, 90, 180, 270]
    .map((a) => {
      const rad = (a * Math.PI) / 180;
      const p = (d) => `${(cx + Math.cos(rad) * d).toFixed(1)}`;
      const q = (d) => `${(cy + Math.sin(rad) * d).toFixed(1)}`;
      return `<line x1="${p(R + 12)}" y1="${q(R + 12)}" x2="${p(R + 30)}" y2="${q(R + 30)}" stroke="#00ff9c" stroke-width="2"/>`;
    })
    .join("");

  // Even vertical rhythm for the text column (baselines)
  const Y = { tiny: 52, who: 88, name: 162, role: 206, school: 240, loc: 274 };
  // Typing timeline (seconds)
  const t = { tiny: 0.2, who: 1.1, name: 1.5, role: 2.4, school: 3.3, loc: 4.5, contact: 5.3 };

  // Contact buttons (inside the card)
  const BY = 330, BH = 32, TY = BY + 21; // box top, height, text baseline
  const cw = 7.9; // generous monospace advance so the label never overflows its box
  const w1 = Math.ceil(44 + PROFILE.linkedin.length * cw);
  const w2 = Math.ceil(44 + PROFILE.email.length * cw);
  const x1 = 48, x2 = x1 + w1 + 14;
  const btn = (x, w, icon, label) => `
    <rect x="${x}" y="${BY}" width="${w}" height="${BH}" rx="4" fill="#0b1a14" stroke="#22d3ee" stroke-opacity="0.35"/>
    ${icon}
    <text x="${x + 36}" y="${TY}" class="btn">${esc(label)}</text>`;
  const liIcon = (x) => `<rect x="${x + 12}" y="${BY + 8}" width="16" height="16" rx="3" fill="#22d3ee"/>
    <text x="${x + 20}" y="${BY + 20.5}" text-anchor="middle" font-size="11" font-weight="800" fill="#04100b">in</text>`;
  const mailIcon = (x) => `<rect x="${x + 11}" y="${BY + 9.5}" width="18" height="13" rx="2" fill="none" stroke="#22d3ee" stroke-width="1.6"/>
    <path d="M${x + 11.8} ${BY + 10.8}L${x + 20} ${BY + 17.5}L${x + 28.2} ${BY + 10.8}" fill="none" stroke="#22d3ee" stroke-width="1.6" stroke-linejoin="round"/>`;
  const contact = `<g opacity="0">
    <animate attributeName="opacity" from="0" to="1" begin="${t.contact}s" dur="0.6s" fill="freeze"/>
    ${btn(x1, w1, liIcon(x1), PROFILE.linkedin)}
    ${btn(x2, w2, mailIcon(x2), PROFILE.email)}
  </g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(PROFILE.name)} - ${esc(PROFILE.role)}. LinkedIn ${esc(PROFILE.linkedin)}, email ${esc(PROFILE.email)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#03070a"/>
      <stop offset="1" stop-color="#06150f"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#00ff9c" stop-opacity="0.24"/>
      <stop offset="0.65" stop-color="#22d3ee" stop-opacity="0.06"/>
      <stop offset="1" stop-color="#22d3ee" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#00ff9c" stop-opacity="0"/>
      <stop offset="0.5" stop-color="#00ff9c" stop-opacity="0.13"/>
      <stop offset="1" stop-color="#00ff9c" stop-opacity="0"/>
    </linearGradient>
    <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M24 0H0V24" fill="none" stroke="#00ff9c" stroke-opacity="0.045"/>
    </pattern>
    <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse">
      <rect width="4" height="1.4" fill="#000" fill-opacity="0.28"/>
    </pattern>
    <clipPath id="avclip"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath>
    <clipPath id="card"><rect width="${W}" height="${H}" rx="14"/></clipPath>
    <filter id="glowText" x="-20%" y="-40%" width="140%" height="180%">
      <feGaussianBlur stdDeviation="3" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="soft" x="-30%" y="-50%" width="160%" height="200%"><feGaussianBlur stdDeviation="0.7"/></filter>
    <style>
      text { font-family: 'SF Mono','Fira Code',Consolas,'Courier New',monospace; }
      .tiny  { font-size: 11px; letter-spacing: 2px; fill: #4f7a68; }
      .prompt{ font-size: 13px; letter-spacing: 1px; fill: #00ff9c; }
      .name  { font-size: 70px; font-weight: 700; fill: #00ff9c; }
      .role  { font-size: 26px; font-weight: 700; fill: #d7fbe9; letter-spacing: 1px; }
      .stack { font-size: 14px; fill: #22d3ee; }
      .dim   { font-size: 14px; fill: #7fb7a2; }
      .btn   { font-size: 12px; fill: #d7fbe9; letter-spacing: 0.4px; }

      @keyframes spin  { to { transform: rotate(360deg); } }
      @keyframes spinr { to { transform: rotate(-360deg); } }
      @keyframes blinkc { 0%,49% { opacity: 1 } 50%,100% { opacity: 0 } }
      @keyframes pulse { 0%,100% { transform: scale(1); opacity: .85 } 50% { transform: scale(1.12); opacity: 1 } }
      @keyframes sweep { from { transform: translateY(-80px) } to { transform: translateY(${H + 20}px) } }
      @keyframes glitchA { 0%,92%,100% { opacity: 0; transform: translate(0,0) } 93% { opacity: .85; transform: translate(-4px,0) } 95% { opacity: .85; transform: translate(3px,1px) } 97% { opacity: .6; transform: translate(-2px,-1px) } 98% { opacity: 0 } }
      @keyframes glitchB { 0%,92%,100% { opacity: 0; transform: translate(0,0) } 93% { opacity: .8; transform: translate(4px,0) } 95% { opacity: .7; transform: translate(-3px,-1px) } 97% { opacity: .5; transform: translate(2px,1px) } 98% { opacity: 0 } }
      @keyframes flicker { 0%,100% { opacity: 1 } 46% { opacity: 1 } 47% { opacity: .85 } 48% { opacity: 1 } 70% { opacity: 1 } 71% { opacity: .92 } 72% { opacity: 1 } }
      @keyframes drawin { from { stroke-dashoffset: 160 } to { stroke-dashoffset: 0 } }
      /* two quick blinks per 6s cycle: lids close from the top, then reopen */
      @keyframes blink {
        0%,38%   { transform: scaleY(0) }
        40%,42%  { transform: scaleY(1) }
        44%,88%  { transform: scaleY(0) }
        90%,92%  { transform: scaleY(1) }
        95%,100% { transform: scaleY(0) }
      }

      .ring   { transform-origin: ${cx}px ${cy}px; animation: spin 40s linear infinite; }
      .ring2  { transform-origin: ${cx}px ${cy}px; animation: spinr 22s linear infinite; }
      .halo   { transform-origin: ${cx}px ${cy}px; animation: pulse 4s ease-in-out infinite; }
      .cursor { animation: blinkc 1.1s steps(1) infinite; }
      .dot    { animation: blinkc 1.6s steps(1) infinite; }
      .beam   { animation: sweep 6s linear infinite; }
      .gA     { fill: #22d3ee; animation: glitchA 7s infinite; animation-delay: 5.5s; opacity: 0; }
      .gB     { fill: #ff2e63; animation: glitchB 7s infinite; animation-delay: 5.5s; opacity: 0; }
      .flick  { animation: flicker 5s infinite; }
      .corner { stroke-dasharray: 160; animation: drawin 1.2s ease-out both; }
      .blink  { transform-box: fill-box; transform-origin: 50% 0%; transform: scaleY(0); animation: blink 6s infinite; animation-delay: 3s; }
    </style>
  </defs>

  <rect width="${W}" height="${H}" rx="14" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" rx="14" fill="url(#grid)"/>
  <rect width="${W}" height="${H}" rx="14" fill="url(#scan)" opacity="0.5"/>

  <!-- sweeping scan beam -->
  <g clip-path="url(#card)"><rect class="beam" x="0" y="0" width="${W}" height="80" fill="url(#beam)"/></g>

  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="#00ff9c" stroke-opacity="0.25"/>

  <!-- corner brackets draw themselves in -->
  <g stroke="#00ff9c" stroke-width="2" fill="none">
    <path class="corner" d="M14 38V14H38"/><path class="corner" d="M${W - 38} 14H${W - 14}V38"/>
    <path class="corner" d="M14 ${H - 38}V${H - 14}H38"/><path class="corner" d="M${W - 38} ${H - 14}H${W - 14}V${H - 38}"/>
  </g>

  ${typed(`root@${USER}:~$ ./profile`, 48, Y.tiny, "tiny", t.tiny, 0.03, 11, 2)}
  ${typed("> whoami", 48, Y.who, "prompt", t.who, 0.05, 13, 1)}

  <!-- name with periodic RGB glitch -->
  <g class="flick">
    <text x="46" y="${Y.name}" class="name gA">${esc(PROFILE.name)}</text>
    <text x="46" y="${Y.name}" class="name gB">${esc(PROFILE.name)}</text>
    ${typed(PROFILE.name, 46, Y.name, "name", t.name, 0.09, 70, 0, 'filter="url(#glowText)"')}
  </g>

  ${typed(PROFILE.role, 48, Y.role, "role", t.role, 0.05, 26, 1)}
  ${typed("// " + PROFILE.school, 48, Y.school, "stack", t.school, 0.03, 14)}
  ${typed("// " + PROFILE.location, 48, Y.loc, "dim", t.loc, 0.04, 14)}

  <line x1="48" y1="312" x2="${W - 48}" y2="312" stroke="#00ff9c" stroke-opacity="0.2"/>
  ${contact}

  <g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${t.contact}s" dur="0.6s" fill="freeze"/>
    <circle class="dot" cx="${W - 300}" cy="346" r="4" fill="#00ff9c"/>
    <text x="${W - 48}" y="350" text-anchor="end" class="tiny"><tspan fill="#00ff9c">ONLINE</tspan>  [ CONNECTION SECURE ]</text>
  </g>

  <!-- avatar -->
  <circle class="halo" cx="${cx}" cy="${cy}" r="${R + 70}" fill="url(#glow)"/>
  <g class="ring2">
    <circle cx="${cx}" cy="${cy}" r="${R + 12}" fill="none" stroke="#22d3ee" stroke-width="1.5" stroke-dasharray="3 9" stroke-opacity="0.7"/>
    <circle cx="${cx + R + 12}" cy="${cy}" r="4.5" fill="#22d3ee" filter="url(#glowText)"/>
  </g>
  <g class="ring">
    <circle cx="${cx}" cy="${cy}" r="${R + 22}" fill="none" stroke="#00ff9c" stroke-width="2" stroke-dasharray="70 30 6 30" stroke-linecap="round"/>
    <circle cx="${cx - R - 22}" cy="${cy}" r="3.5" fill="#00ff9c" filter="url(#glowText)"/>
  </g>
  ${ticks}
  <circle cx="${cx}" cy="${cy}" r="${R + 2}" fill="#04100b"/>
  <g clip-path="url(#avclip)">
    <image x="${(cx - 184 * S).toFixed(2)}" y="${(cy - 184 * S).toFixed(2)}" width="${(368 * S).toFixed(2)}" height="${(368 * S).toFixed(2)}" href="data:image/jpeg;base64,${AVATAR}"/>
    ${lids}
  </g>
  <circle cx="${cx}" cy="${cy}" r="${R + 2}" fill="none" stroke="#00ff9c" stroke-opacity="0.8" stroke-width="1.5"/>
</svg>
`;
}

fs.mkdirSync("assets", { recursive: true });
fs.writeFileSync("assets/profile-card.svg", render());
console.log("Wrote assets/profile-card.svg");
