// Slices assets/profile-card.svg so the LinkedIn / email buttons inside the card are clickable.
import fs from "node:fs";

const src = fs.readFileSync(new URL("../assets/profile-card.svg", import.meta.url), "utf8");
const noAvatar = src.replace(/<image [^>]*href="data:image\/jpeg;base64,[^"]*"[^>]*\/>/, "");
const write = (name, svg) => fs.writeFileSync(new URL(`../assets/${name}`, import.meta.url), svg);

const slice = (svg, x, y, w, h, name) =>
  write(name, svg.replace(/^(<svg [^>]*?)width="\d+" height="\d+" viewBox="[^"]*"/, `$1width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}"`));

const ROW = 326, H = 384, W = 900;
slice(src, 0, 0, W, ROW, "card-top.svg");
slice(noAvatar, 0, ROW, 46, H - ROW, "card-left.svg");
slice(noAvatar, 46, ROW, 238, H - ROW, "card-linkedin.svg");
slice(noAvatar, 284, ROW, 10, H - ROW, "card-gap.svg");
slice(noAvatar, 294, ROW, 232, H - ROW, "card-email.svg");
slice(noAvatar, 526, ROW, W - 526, H - ROW, "card-right.svg");
console.log("Wrote card slices");
