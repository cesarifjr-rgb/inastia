import { access, readdir, stat } from "node:fs/promises";
import sharp from "sharp";

// The render masters live outside the web root. Verify the release files
// without ever regenerating a public copy of an owner's photo.
const fonts = [
  "hanken.woff2", "hanken-grotesk-LICENSE.txt",
  "newsreader-normal.woff2", "newsreader-italic.woff2", "newsreader-LICENSE.txt",
];
await Promise.all(fonts.map(file => access(`public/fonts/${file}`)));
const gallery = await readdir("public/images");
if (gallery.some(file => /^(?:villa_amichi|villa_lova|casa_verde)[.-]/.test(file))) {
  throw new Error("A retired property photograph is present in the public directory.");
}

const stills = new Map<string, number[]>([
  ["cap-jour", [960,1320,1672]],
  ["cap-nuit", [960,1320,1672]],
  ["lanterne", [800,1254,1672]],
  ["inastia-family-pool-welcome", [480,720,960,1400]],
  ["inastia-intendance-home", [480,800,1122]],
  ["inastia-private-concierge", [480,800,1122]],
  ["inastia-partners-hero", [480,800,1254]],
]);
for (const print of ["aigrette","riviere","pin","sable","port","agrumes","volets","carnet"]) {
  stills.set("corse-" + print, [448,828]);
}
async function checkImage(file: string, width: number, height?: number): Promise<void> {
  const info = await sharp("public/images/" + file).metadata();
  if (info.width !== width || (height && info.height !== height)) throw new Error("Unexpected size for " + file);
}
for (const [name,widths] of stills) {
  await Promise.all(widths.flatMap(width => ["avif","webp"].map(type =>
    checkImage(`${name}-${width}.${type}`,width))));
}
await Promise.all([
  checkImage("cle.webp",1680,840),
  checkImage("cle-mobile.webp",800,400),
  checkImage("geste.webp",3600,3600),
  checkImage("geste-mobile.webp",2304,2304),
  checkImage("inastia-share.png",1200,630),
  checkImage("inastia-share-en.png",1200,630),
]);
for (const light of ["jour", "nuit"]) {
  for (const device of ["", "-mobile"]) {
    for (const codec of ["", "-av1"]) {
      const file = `public/films/cap-${light}${device}${codec}.mp4`;
      const { size } = await stat(file);
      if (size < 1 || size >= (device ? 650_000 : 1_400_000)) throw new Error("Unexpected film size for " + file);
    }
  }
}
console.log("Local fonts, coastal prints, 3D poses and both film sets verified.");
