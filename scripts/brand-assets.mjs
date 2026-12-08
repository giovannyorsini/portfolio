import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const ORIGIN = "https://brand.local";
const messages = JSON.parse(readFileSync(join(ROOT, "src", "i18n", "messages.json"), "utf8"));

const C = { bg: "#101315", ink: "#E7ECEC", muted: "#9AA4A8", accent: "#86A8FF", line: "#4C575D" };

const FONTS = `
@font-face { font-family: Archivo; font-weight: 100 900; font-stretch: 62% 125%; src: url(/fonts/archivo-latin.woff2) format("woff2"); }
@font-face { font-family: Archivo; font-weight: 100 900; font-stretch: 62% 125%; src: url(/fonts/archivo-latin-ext.woff2) format("woff2"); unicode-range: U+0100-02BA; }
@font-face { font-family: "JetBrains Mono"; font-weight: 400 500; src: url(/fonts/jetbrains-mono-latin.woff2) format("woff2"); }
* { margin: 0; box-sizing: border-box; }
html, body { width: 100%; height: 100%; }
body { background: ${C.bg}; color: ${C.ink}; font-family: Archivo, sans-serif; -webkit-font-smoothing: antialiased; }
.cond { font-stretch: 72%; font-weight: 750; letter-spacing: -0.005em; }`;

function iconHtml(size, { rounded }) {
  const small = size < 64;
  const font = Math.round(size * (small ? 0.66 : 0.46));
  const radius = rounded ? Math.round(size * 0.22) : 0;
  return `<style>${FONTS}
body { display: grid; place-items: center; background: transparent; }
.tile { width: ${size}px; height: ${size}px; border-radius: ${radius}px; background: ${C.bg}; display: grid; place-content: center; justify-items: center; gap: ${Math.round(size * 0.06)}px; }
.go { font-size: ${font}px; line-height: 0.8; letter-spacing: ${small ? "-0.02em" : "0"}; }
.chalk { position: relative; width: ${Math.round(size * 0.52)}px; height: ${Math.max(2, Math.round(size * 0.035))}px; background: ${C.accent}; }
.chalk::before, .chalk::after { content: ""; position: absolute; top: -${Math.round(size * 0.04)}px; width: ${Math.max(1, Math.round(size * 0.012))}px; height: ${Math.round(size * 0.115)}px; background: ${C.accent}; }
.chalk::before { left: 0; } .chalk::after { right: 0; }
</style><div class="tile"><span class="go cond">GO</span>${small ? "" : '<span class="chalk"></span>'}</div>`;
}

function render(text) {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return text
    .split("\n")
    .map((line) =>
      esc(line)
        .replace(/\*([^*]+)\*/g, "$1")
        .replace(/(\S+-\S+)/g, '<span style="white-space: nowrap">$1</span>'),
    )
    .map((line) => `<span class="ln">${line}</span>`)
    .join("");
}

function ogHtml(lang) {
  const t = (k) => messages[k][lang];
  return `<style>${FONTS}
body { position: relative; overflow: hidden; padding: 64px 0 0 72px; }
.tape { position: absolute; inset: 0 0 auto; height: 14px; opacity: .8;
  background: repeating-linear-gradient(90deg, ${C.line} 0 1px, transparent 1px 12px) 0 0 / 100% 6px no-repeat,
              repeating-linear-gradient(90deg, ${C.line} 0 1px, transparent 1px 60px) 0 0 / 100% 14px no-repeat; }
.brand { font-size: 26px; text-transform: uppercase; letter-spacing: .01em; }
h1 { margin-top: 64px; width: 640px; font-size: 70px; line-height: .93; text-wrap: balance; }
h1 .ln { display: block; } h1 .ln + .ln { margin-top: .12em; } h1 .ln:first-child { color: ${C.accent}; }
.chalk { position: relative; width: 600px; height: 3px; margin-top: 42px; background: ${C.accent}; }
.chalk::before, .chalk::after { content: ""; position: absolute; top: -8px; width: 2px; height: 19px; background: ${C.accent}; }
.chalk::before { left: 0; } .chalk::after { right: 0; }
.stack { margin-top: 38px; font: 500 24px "JetBrains Mono", monospace; color: ${C.muted}; }
.photo { position: absolute; right: 72px; top: 84px; width: 368px; height: 460px; border-radius: 6px; overflow: hidden; background: #1F2529; }
.photo img { width: 100%; height: 100%; object-fit: cover; }
.rule { position: absolute; right: 44px; top: 84px; width: 14px; height: 460px;
  background: linear-gradient(${C.line}, ${C.line}) 0 0 / 1px 100% no-repeat,
              repeating-linear-gradient(180deg, ${C.line} 0 1px, transparent 1px 10px) 0 0 / 7px 100% no-repeat,
              repeating-linear-gradient(180deg, ${C.line} 0 1px, transparent 1px 50px) 0 0 / 14px 100% no-repeat; }
</style>
<div class="tape"></div>
<p class="brand cond">Giovanny Orsini</p>
<h1 class="cond">${render(t("x4.h1"))}</h1>
<div class="chalk"></div>
<p class="stack">React · TypeScript · Node.js</p>
<div class="photo"><img src="/img/portrait-819.jpg" alt=""></div>
<div class="rule"></div>`;
}

function pngIco(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = 6 + 16 * pngs.length;
  const entries = pngs.map(({ size, data }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

const browser = await chromium.launch();
const context = await browser.newContext({ deviceScaleFactor: 1 });
await context.route(`${ORIGIN}/**`, async (route) => {
  const path = new URL(route.request().url()).pathname;
  if (path.startsWith("/fonts/") || path.startsWith("/img/")) {
    const type = path.endsWith(".woff2") ? "font/woff2" : "image/jpeg";
    return route.fulfill({ contentType: type, body: readFileSync(join(ROOT, "public", path)) });
  }
  return route.fulfill({ contentType: "text/html; charset=utf-8", body: decodeURIComponent(path.slice(1)) });
});

async function shoot(html, width, height, transparent) {
  const page = await context.newPage();
  await page.setViewportSize({ width, height });
  await page.route(`${ORIGIN}/page`, (route) =>
    route.fulfill({
      contentType: "text/html; charset=utf-8",
      body: `<!doctype html><meta charset="utf-8">${html}`,
    }),
  );
  await page.goto(`${ORIGIN}/page`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("networkidle");
  const data = await page.screenshot({ type: "png", omitBackground: transparent });
  await page.close();
  return data;
}

const APP = join(ROOT, "src", "app");
writeFileSync(join(APP, "icon.png"), await shoot(iconHtml(512, { rounded: true }), 512, 512, true));
writeFileSync(join(APP, "apple-icon.png"), await shoot(iconHtml(180, { rounded: false }), 180, 180, false));
const icoSizes = [16, 32, 48];
const icoPngs = [];
for (const size of icoSizes)
  icoPngs.push({ size, data: await shoot(iconHtml(size, { rounded: true }), size, size, true) });
writeFileSync(join(APP, "favicon.ico"), pngIco(icoPngs));

mkdirSync(join(ROOT, "public", "og"), { recursive: true });
for (const lang of ["en", "pt"]) {
  writeFileSync(join(ROOT, "public", "og", `og-${lang}.png`), await shoot(ogHtml(lang), 1200, 630, false));
}
await browser.close();
console.log("wrote src/app/icon.png, apple-icon.png, favicon.ico and public/og/og-en.png, og-pt.png");
