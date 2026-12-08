import { mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SRC = join(ROOT, "src", "assets");
const OUT = join(ROOT, "public", "img");
const MANIFEST = JSON.parse(readFileSync(join(ROOT, "src", "lib", "images.json"), "utf8"));

const ENCODERS = {
  avif: (img) => img.avif({ quality: 55, effort: 6 }),
  webp: (img) => img.webp({ quality: 78, effort: 6 }),
  jpg: (img) => img.jpeg({ quality: 82, progressive: true, mozjpeg: true }),
};

mkdirSync(OUT, { recursive: true });
let bytes = 0;
for (const [name, { source, extract, widths }] of Object.entries(MANIFEST)) {
  const cropped = sharp(join(SRC, source)).extract(extract).flatten({ background: "#101315" });
  for (const width of widths) {
    for (const [ext, encode] of Object.entries(ENCODERS)) {
      const file = join(OUT, `${name}-${width}.${ext}`);
      await encode(cropped.clone().resize({ width, kernel: "lanczos3" })).toFile(file);
      bytes += statSync(file).size;
    }
  }
  console.log(`${name}: ${widths.join(", ")} px`);
}
console.log(`wrote ${(bytes / 1024).toFixed(0)} KB to public/img`);
