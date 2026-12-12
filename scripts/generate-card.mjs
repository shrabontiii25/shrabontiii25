// Generates assets/profile-card.svg — animated cyber / sci-fi profile card.
// Usage: node scripts/generate-card.mjs
// Avatar: reads scripts/avatar.jpg if present; otherwise reuses the avatar already
// embedded in assets/profile-card.svg, so the script works straight from the repo.
import fs from "node:fs";
import { USER, C, esc, f1, typed, chipSvg, frame, footer } from "./lib.mjs";

const PROFILE = {
  name: "Shrabonti",
  role: "Software Engineer",
  school: "CS student @ Monash University",
  location: "Malaysia",
  linkedin: "in/shrabonti-m-134632302",
  email: "shrabonti1506@gmail.com",
};

// ---------- avatar ----------
function loadAvatar() {
  const jpg = new URL("./avatar.jpg", import.meta.url);
  if (fs.existsSync(jpg)) return fs.readFileSync(jpg).toString("base64");
  const svg = new URL("../assets/profile-card.svg", import.meta.url);
  if (fs.existsSync(svg)) {
    const m = fs.readFileSync(svg, "utf8").match(/data:image\/jpeg;base64,([A-Za-z0-9+/=]+)/);
    if (m) return m[1];
  }
  throw new Error("No avatar found: put the image at scripts/avatar.jpg");
}
const AVATAR = loadAvatar();


function render() {
  const W = 900, H = 384;
  const HUD_SCALE = 1.0;        // whole ring + avatar
  const R_OUT = 146 * HUD_SCALE; // outermost tick of the HUD
  const MARGIN = 46;            // gap from the HUD to the card's top, bottom and right edges (all equal)
  const cx = W - MARGIN - R_OUT, cy = H / 2;   // HUD centre: vertically centred, so top and bottom gaps match
  const DIV_END = cx - R_OUT - 32;             // text column (divider etc.) stops before the HUD
  const RA = 94;                // avatar radius (FULL image, nothing cropped)

  // The source image is 368px with the character inside a circle of radius ~172.
  // Clip at 172 -> whole avatar visible (and the little badge in the corner is outside it).
  const S = RA / 172;
  const map = (x, y) => [cx + (x - 184) * S, cy + (y - 184) * S];

  // ---------- geometry helpers ----------
  const pt = (r, a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
  const arc = (r, a0, a1) => {
    const [x0, y0] = pt(r, a0), [x1, y1] = pt(r, a1);
    return `M${f1(x0)} ${f1(y0)}A${r} ${r} 0 0 ${a1 > a0 ? 1 : 0} ${f1(x1)} ${f1(y1)}`;
  };

  // comet: head + fading tail built from short arc segments
  function comet(r, headDeg, n, step, color, sw, dir = 1) {
    let out = "";
    for (let i = 0; i < n; i++) {
      const a1 = headDeg - dir * i * step;
      const a0 = a1 - dir * (step + 0.6);
      const op = Math.pow(1 - i / n, 1.7).toFixed(3);
      out += `<path d="${arc(r, a0, a1)}" stroke="${color}" stroke-opacity="${op}" stroke-width="${sw}"/>`;
    }
    const [hx, hy] = pt(r, headDeg);
    return `<g fill="none" stroke-linecap="butt">${out}</g>
      <circle cx="${f1(hx)}" cy="${f1(hy)}" r="${(sw * 1.25).toFixed(1)}" fill="${color}" filter="url(#glow)"/>`;
  }

  // ---------- eyelids (blink) in source-image coordinates ----------
  const lid = (x, y, rx, ry, rot) => {
    const [px, py] = map(x, y);
    const a = rx * S, b = ry * S;
    return `<g class="blink"><g transform="rotate(${rot} ${px.toFixed(2)} ${py.toFixed(2)})">
        <ellipse cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" rx="${(a + 0.3).toFixed(2)}" ry="${(b + 0.3).toFixed(2)}" fill="#2adb93" filter="url(#soft)"/>
        <path d="M${(px - a * 0.77).toFixed(2)} ${(py + b * 0.4).toFixed(2)}Q${px.toFixed(2)} ${(py + b * 1.1).toFixed(2)} ${(px + a * 0.77).toFixed(2)} ${(py + b * 0.4).toFixed(2)}" fill="none" stroke="#0a7a4c" stroke-opacity="0.55" stroke-width="0.7" stroke-linecap="round"/>
      </g></g>`;
  };
  const lids = lid(103.5, 130.5, 10, 9, 28) + lid(153, 134.5, 18, 6.5, -3);

  // ---------- layout ----------
  const Y = { tiny: 52, who: 88, name: 162, role: 206, school: 240, loc: 274 };
  const t = { tiny: 0.2, who: 1.1, name: 1.5, role: 2.4, school: 3.3, loc: 4.5, contact: 5.3 };
  const card = `M0 0H874L900 26V384H26L0 358Z`;

  // ---------- HUD ring text ----------
  const ringTextR = 129;
  const circ = 2 * Math.PI * ringTextR;
  const unit = "SHRABONTI//SYS.ONLINE//0xA7F3//";
  const ringTxt = unit.repeat(4); // whole repeats only, so the seam reads cleanly
  const nChars = [...ringTxt].length;
  const lsp = (circ / nChars - 7 * 0.6).toFixed(2);

  const ticksFine = `<circle cx="${cx}" cy="${cy}" r="141" fill="none" stroke="${C.green}" stroke-opacity="0.4" stroke-width="5" stroke-dasharray="1.2 ${(2 * Math.PI * 141 / 120 - 1.2).toFixed(3)}"/>`;
  const cardinals = [0, 90, 180, 270]
    .map((a) => {
      const [x0, y0] = pt(134, a), [x1, y1] = pt(146, a);
      return `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${C.green}" stroke-width="2"/>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(PROFILE.name)} - ${esc(PROFILE.role)}. LinkedIn ${esc(PROFILE.linkedin)}, email ${esc(PROFILE.email)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#020806"/>
      <stop offset="0.6" stop-color="#04110b"/>
      <stop offset="1" stop-color="#06170f"/>
    </linearGradient>
    <radialGradient id="glowBg" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${C.cyan}" stop-opacity="0.22"/>
      <stop offset="0.55" stop-color="${C.green}" stop-opacity="0.07"/>
      <stop offset="1" stop-color="${C.green}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/>
      <stop offset="0.5" stop-color="${C.cyan}" stop-opacity="0.12"/>
      <stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="edge" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.green}"/><stop offset="0.55" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.blue}"/>
    </linearGradient>
    <linearGradient id="ringg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.cyan}"/><stop offset="0.5" stop-color="${C.green}"/><stop offset="1" stop-color="${C.blue}"/>
    </linearGradient>
    <linearGradient id="scanline" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/>
      <stop offset="0.5" stop-color="${C.cyan}" stop-opacity="0.9"/>
      <stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="divider" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.green}" stop-opacity="0.5"/>
      <stop offset="0.5" stop-color="${C.green}" stop-opacity="0.15"/>
      <stop offset="1" stop-color="${C.green}" stop-opacity="0.5"/>
    </linearGradient>
    <linearGradient id="pktg" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset="1" stop-color="${C.cyan}"/>
    </linearGradient>

    <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M24 0H0V24" fill="none" stroke="${C.cyan}" stroke-opacity="0.05"/>
    </pattern>
    <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse">
      <rect width="4" height="1.4" fill="#000" fill-opacity="0.28"/>
    </pattern>

    <clipPath id="avclip"><circle cx="${cx}" cy="${cy}" r="${RA}"/></clipPath>
    <clipPath id="card"><path d="${card}"/></clipPath>
    <path id="ringpath" d="M${cx} ${cy - ringTextR}A${ringTextR} ${ringTextR} 0 1 1 ${cx - 0.01} ${cy - ringTextR}"/>


    <filter id="glowText" x="-20%" y="-40%" width="140%" height="180%">
      <feGaussianBlur stdDeviation="3" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="glow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="1.8" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="soft" x="-30%" y="-50%" width="160%" height="200%"><feGaussianBlur stdDeviation="0.7"/></filter>

    <style>
      text { font-family: 'SF Mono','Fira Code',Consolas,'Courier New',monospace; }
      .tiny  { font-size: 11px; letter-spacing: 2px; fill: #4f7a68; }
      .mini  { font-size: 9px;  letter-spacing: 2px; fill: #5fa3a6; }
      .prompt{ font-size: 13px; letter-spacing: 1px; fill: ${C.green}; }
      .name  { font-size: 70px; font-weight: 700; fill: ${C.green}; }
      .role  { font-size: 26px; font-weight: 700; fill: ${C.ink}; letter-spacing: 1px; }
      .stack { font-size: 14px; fill: ${C.cyan}; }
      .dim   { font-size: 14px; fill: #7fb7a2; }
      .btn   { font-size: 12px; fill: ${C.ink}; letter-spacing: 0.4px; }
      .rtxt  { font-size: 7px; fill: ${C.cyan}; fill-opacity: 0.75; letter-spacing: ${lsp}px; }

      @keyframes spin   { to { transform: rotate(360deg); } }
      @keyframes spinr  { to { transform: rotate(-360deg); } }
      @keyframes blinkc { 0%,49% { opacity: 1 } 50%,100% { opacity: 0 } }
      @keyframes pulse  { 0%,100% { transform: scale(1); opacity: .8 } 50% { transform: scale(1.1); opacity: 1 } }
      @keyframes sweep  { from { transform: translateY(-80px) } to { transform: translateY(404px) } }
      @keyframes drawin { from { stroke-dashoffset: 160 } to { stroke-dashoffset: 0 } }
      @keyframes travel { from { stroke-dashoffset: 0 } to { stroke-dashoffset: -1000 } }
      @keyframes edgeglow { 0%,100% { stroke-opacity: .35 } 50% { stroke-opacity: .8 } }
      @keyframes ping   { 0% { transform: scale(1); opacity: .7 } 100% { transform: scale(1.42); opacity: 0 } }
      @keyframes pkt    { from { stroke-dashoffset: 0 } to { stroke-dashoffset: -200 } }
      @keyframes blink {
        0%,60%   { transform: scaleY(0) }
        62%,64%  { transform: scaleY(1) }
        66%,68%  { transform: scaleY(0) }
        70%,72%  { transform: scaleY(1) }
        75%,100% { transform: scaleY(0) }
      }

      .o      { transform-origin: ${cx}px ${cy}px; }
      .cw1    { animation: spin 16s linear infinite; }
      .cw2    { animation: spin 7s linear infinite; }
      .cw3    { animation: spin 22s linear infinite; }
      .cw4    { animation: spin 160s linear infinite; }
      .ccw1   { animation: spinr 9s linear infinite; }
      .ccw2   { animation: spinr 55s linear infinite; }
      .ccw3   { animation: spinr 90s linear infinite; }
      .halo   { animation: pulse 4s ease-in-out infinite; }
      .ping   { animation: ping 3.2s ease-out infinite; }
      .cursor { animation: blinkc 1.1s steps(1) infinite; }
      .dot    { animation: blinkc 1.6s steps(1) infinite; }
      .beam   { animation: sweep 3.5s ease-in-out 0.3s 1 both; }
      .corner { stroke-dasharray: 160; animation: drawin 1.2s ease-out both; }
      .blink  { transform-box: fill-box; transform-origin: 50% 0%; transform: scaleY(0); animation: blink 5s infinite; animation-delay: 2s; }
      .edge   { animation: edgeglow 4s ease-in-out infinite; }
      .runA   { stroke-dasharray: 130 870; animation: travel 8s linear infinite; }
      .runAt  { stroke-dasharray: 260 740; animation: travel 8s linear infinite; }
      .runB   { stroke-dasharray: 36 964;  animation: travel 8s linear infinite; animation-delay: -4s; }
      .pkt    { stroke-dasharray: 8 192; animation: pkt 4s linear infinite; }
      .btnbox { animation: edgeglow 3.5s ease-in-out infinite; }
    </style>
  </defs>

  <!-- background -->
  <g clip-path="url(#card)">
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    <rect width="${W}" height="${H}" fill="url(#grid)"/>
    <rect width="${W}" height="${H}" fill="url(#scan)" opacity="0.5"/>
    <g class="halo o"><circle cx="${cx}" cy="${cy}" r="175" fill="url(#glowBg)"/></g>
    <rect class="beam" x="0" y="0" width="${W}" height="80" fill="url(#beam)"/>
  </g>

  <!-- card edge: dim base + two light-runners (cyan comet and a magenta spark) -->
  <path class="edge" d="${card}" fill="none" stroke="url(#edge)" stroke-width="1.5"/>
  <path class="runAt" d="${card}" pathLength="1000" fill="none" stroke="${C.green}" stroke-opacity="0.25" stroke-width="2" stroke-linecap="round"/>
  <path class="runA" d="${card}" pathLength="1000" fill="none" stroke="${C.green}" stroke-width="2.4" stroke-linecap="round" filter="url(#glow)"/>
    <g stroke-width="3" stroke-linecap="round">
    <path d="M872 1.5L898.5 28" stroke="${C.green}"/><path d="M1.5 356L28 382.5" stroke="${C.green}"/>
  </g>
  <rect x="64" y="0" width="86" height="3" fill="${C.green}"/>
  <rect x="750" y="381" width="86" height="3" fill="${C.green}"/>
  <g stroke="${C.cyan}" stroke-width="2" fill="none">
    <path class="corner" d="M14 38V14H38"/>
    <path class="corner" d="M862 370H886V346"/>
  </g>

  <!-- text column -->
  ${typed(`root@${USER}:~$ ./profile`, 48, Y.tiny, "tiny", t.tiny, 0.03, 11, 2)}
  ${typed("> whoami", 48, Y.who, "prompt", t.who, 0.05, 13, 1)}

  ${typed(PROFILE.name, 46, Y.name, "name", t.name, 0.09, 70, 0, 'filter="url(#glowText)"')}

  ${typed(PROFILE.role, 48, Y.role, "role", t.role, 0.05, 26, 1)}
  ${typed("// " + PROFILE.school, 48, Y.school, "stack", t.school, 0.03, 14)}
  ${typed("// " + PROFILE.location, 48, Y.loc, "dim", t.loc, 0.04, 14)}

  <!-- blinking terminal cursor, appears once the last line is typed -->
  <g opacity="0"><set attributeName="opacity" to="1" begin="5s" fill="freeze"/>
    <rect class="cursor" x="146" y="261" width="9" height="15" fill="${C.green}"/>
  </g>

  <!-- divider -->
  <line x1="48" y1="312" x2="${DIV_END}" y2="312" stroke="url(#divider)"/>

  <!-- status line, bottom-left under the divider (clear of the HUD) -->
  <g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${t.contact}s" dur="0.6s" fill="freeze"/>
    <circle class="dot" cx="52" cy="342" r="4" fill="${C.green}"/>
    <text x="66" y="346" class="tiny"><tspan fill="${C.green}">ONLINE</tspan>  [ CONNECTION SECURE ]</text>
  </g>


  <!-- ================= TERMINAL HUD AVATAR ================= -->
  <g transform="translate(${cx} ${cy}) scale(${HUD_SCALE}) translate(${-cx} ${-cy})">
  ${ticksFine}
  ${cardinals}
  <g class="o ccw2">
    <text class="rtxt"><textPath href="#ringpath">${esc(ringTxt)}</textPath></text>
  </g>
  <circle cx="${cx}" cy="${cy}" r="123" fill="none" stroke="${C.green}" stroke-opacity="0.3" stroke-width="0.8"/>
  <g class="o cw1">
    <circle cx="${cx}" cy="${cy}" r="116" fill="none" stroke="${C.green}" stroke-width="1.6" pathLength="360" stroke-dasharray="70 20 30 20 70 20 30 120" stroke-opacity="0.85"/>
  </g>
  <g class="o ccw1">
    <circle cx="${cx}" cy="${cy}" r="106" fill="none" stroke="${C.green}" stroke-opacity="0.55" stroke-width="1.5" stroke-dasharray="3 9"/>
  </g>

  <!-- avatar (full image, nothing cropped) -->
  <circle cx="${cx}" cy="${cy}" r="${RA + 2}" fill="#04100b"/>
  <g clip-path="url(#avclip)">
    <image x="${(cx - 184 * S).toFixed(2)}" y="${(cy - 184 * S).toFixed(2)}" width="${(368 * S).toFixed(2)}" height="${(368 * S).toFixed(2)}" href="data:image/jpeg;base64,${AVATAR}"/>
    ${lids}
  </g>
  <circle cx="${cx}" cy="${cy}" r="${RA + 1.5}" fill="none" stroke="${C.green}" stroke-opacity="0.85" stroke-width="1.5"/>
  </g>
</svg>
`;
}

// ---------- contact buttons (separate images so each can have its own link) ----------
function renderButton(kind, label) {
  const BH = 32, k = 8, PAD = 4, cw = 7.9;
  const BW = Math.ceil(44 + label.length * cw);
  const W = BW + PAD * 2, H = BH + PAD * 2;
  const x = PAD, y = PAD;
  const poly = `${x},${y} ${x + BW - k},${y} ${x + BW},${y + k} ${x + BW},${y + BH} ${x + k},${y + BH} ${x},${y + BH - k}`;
  const icon = kind === "linkedin"
    ? `<rect x="${x + 12}" y="${y + 8}" width="16" height="16" rx="3" fill="${C.cyan}"/>
    <text x="${x + 20}" y="${y + 20.5}" text-anchor="middle" font-size="11" font-weight="800" fill="#04100b">in</text>`
    : `<rect x="${x + 11}" y="${y + 9.5}" width="18" height="13" rx="2" fill="none" stroke="${C.cyan}" stroke-width="1.6"/>
    <path d="M${x + 11.8} ${y + 10.8}L${x + 20} ${y + 17.5}L${x + 28.2} ${y + 10.8}" fill="none" stroke="${C.cyan}" stroke-width="1.6" stroke-linejoin="round"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(kind)}: ${esc(label)}">
  <style>text { font-family: 'SF Mono','Fira Code',Consolas,'Courier New',monospace; } .btn { font-size: 12px; fill: ${C.ink}; letter-spacing: 0.4px; }</style>
  <polygon points="${poly}" fill="#07150e" stroke="${C.cyan}" stroke-opacity="0.6"/>
  <path d="M${x} ${y + BH - k}V${y + BH}H${x + k}" fill="none" stroke="${C.green}" stroke-width="2"/>
  ${icon}
  <text x="${x + 36}" y="${y + 21}" class="btn">${esc(label)}</text>
</svg>
`;
}

// ---------- tech stack panel ----------
const STACK = [
  ["languages", ["Python", "JavaScript", "TypeScript", "Java", "SQL"]],
  ["frontend", ["React", "Next.js", "Angular", "HTML/CSS", "Tailwind CSS"]],
  ["backend", ["Node.js", "NestJS", "Express", "FastAPI", "REST APIs"]],
  ["data", ["PostgreSQL", "MongoDB", "Redis"]],
  ["infrastructure", ["Docker", "AWS", "Linux", "GitHub Actions"]],
  ["engineering", ["Git", "VS Code", "Pytest", "Jest", "CI/CD"]],
];


// label + chips rows (tech stack)
function renderPanel(groups, cmd, unit) {
  const ROW0 = 90, ROWH = 46, CX0 = 220;
  const H = ROW0 + groups.length * ROWH + 64;
  const total = groups.reduce((n, [, items]) => n + items.length, 0);
  let rows = "";
  groups.forEach(([label, items], r) => {
    const y = ROW0 + r * ROWH;
    const start = 1.0 + r * 0.7;
    rows += typed("> " + label, 48, y + 19, "prompt", start, 0.05, 13, 1);
    let x = CX0, n = 0;
    for (const item of items) {
      const c = chipSvg(x, y, item, (start + 0.45 + n * 0.1).toFixed(2));
      rows += c.svg;
      x += c.w + 10;
      n++;
    }
  });
  const endT = 1.0 + groups.length * 0.7 + 0.8;
  return frame({
    H,
    label: `${unit}: ${groups.map(([l, i]) => l + ": " + i.join(", ")).join("; ")}`,
    body: `  ${typed(`root@${USER}:~$ ${cmd}`, 48, 52, "head", 0.2, 0.04, 15, 1)}\n${rows}`,
    footer: footer(H, endT, `${total} ${unit.toUpperCase()}`, "[ LOADED ]"),
  });
}


const write = (name, svg) => fs.writeFileSync(new URL(`../assets/${name}`, import.meta.url), svg);
fs.mkdirSync(new URL("../assets/", import.meta.url), { recursive: true });
write("profile-card.svg", render());
write("stack-card.svg", renderPanel(STACK, "cat ~/stack.txt", "modules"));
write("contact-linkedin.svg", renderButton("linkedin", PROFILE.linkedin));
write("contact-email.svg", renderButton("email", PROFILE.email));
console.log("Wrote profile, stack and contact buttons to assets/  (contributions + projects: scripts/generate-dynamic.mjs)");
