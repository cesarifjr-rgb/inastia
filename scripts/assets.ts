import sharp from "sharp";
import { mkdir, access } from "node:fs/promises";

await mkdir("public/images", { recursive: true });
for (const name of ["villa_amichi", "villa_lova", "casa_verde"]) {
  for (const width of [240, 480, 800, 1200]) {
    const input = sharp(`${name}.webp`).resize({
      width,
      withoutEnlargement: true,
    });
    await Promise.all([
      input
        .clone()
        .avif({ quality: 58, effort: 6 })
        .toFile(`public/images/${name}-${width}.avif`),
      input
        .clone()
        .webp({ quality: 82 })
        .toFile(`public/images/${name}-${width}.webp`),
    ]);
  }
}
// The customised Latin subsets and their OFL notices are versioned in public/fonts.
for (const file of [
  "hanken.woff2", "hanken-grotesk-LICENSE.txt",
  "newsreader-normal.woff2", "newsreader-italic.woff2", "newsreader-LICENSE.txt",
]) {
  await access(`public/fonts/${file}`);
}
console.log("Property photos prepared and local type files verified.");
