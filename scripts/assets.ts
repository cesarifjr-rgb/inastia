import { access, readFile, readdir, stat } from "node:fs/promises";
import sharp from "sharp";
import { guestObjects, serviceObjects } from "../src/objects.ts";

// The render masters live outside the web root. Verify the release files
// without ever regenerating a public copy of an owner's photo.
const fonts = [
  "instrument.woff2", "instrument-LICENSE.txt",
  "fraunces.woff2", "fraunces-italic.woff2", "fraunces-LICENSE.txt",
];
await Promise.all(fonts.map(file => access(`public/fonts/${file}`)));
const gallery = await readdir("public/images");
if (gallery.some(file => /^(?:villa_amichi|villa_lova|casa_verde)[.-]/.test(file))) {
  throw new Error("A retired property photograph is present in the public directory.");
}

const stills = new Map<string, number[]>([
  ["cap-jour", [600,640,832,864,960,1160,1320,1672,1920]],
  ["relief-corse", [400,800]],
  ["inastia-partners-home", [480,800,1122]],
  ["cap-nuit", [600,640,832,864,960,1160,1320,1672,1920]],
  ["dernier", [880,1440,2400]],
  ["dernier-soir", [880,1440,2400]],
  ["travo", [520,880,1360]],
  ["inastia-family-pool-welcome", [480,720,960,1400]],
]);
for (const name of ["home-services","introductions","real-estate"]) {
  stills.set("inastia-partners-" + name, [400,800]);
}
for (const name of [...serviceObjects,...guestObjects]) {
  stills.set("objet-" + name, [192,480]);
}
for (const object of ["cloche","table","audit","volets","metiers","voyage","saison","lettre","avion"]) {
  stills.set("maison-" + object, [480,960]);
}
for (const print of ["aigrette","riviere","pin","sable","port","carnet"]) {
  stills.set("corse-" + print, [448,828]);
}
async function checkImage(file: string, width: number, height?: number): Promise<void> {
  const info = await sharp("public/images/" + file).metadata();
  if (info.width !== width || (height && info.height !== height)) throw new Error("Unexpected size for " + file);
}
for (const [name,widths] of stills) {
  await Promise.all(widths.flatMap(width => ["avif","webp"].map(type =>
    checkImage(`${name}-${width}.${type}`,width, name.startsWith("cap-")
      ? Math.round(width * ([600,864,960].includes(width) ? 1.25 : width <= 1160 ? 1 : 1 / 2.34375)) : undefined))));
}
await Promise.all([
  checkImage("projection.webp",1040,585),
  checkImage("carnet.webp",850,1291),
  checkImage("feuillet.webp",1900,1013),
  checkImage("souvenirs.svg",1664,416),
  checkImage("goeland.webp", 55 * 96, 80),
  checkImage("grain.webp", 140, 140),
  ...["avif","webp"].flatMap(ext => [
    checkImage("cle." + ext,1680,3360),
    checkImage("cle-mobile." + ext,800,1600),
    checkImage("reliure." + ext,3660,3904),
    checkImage("reliure-mobile." + ext,2340,2496),
    ...["", "-1", "-2", "-3"].flatMap(scene => [
      checkImage(`geste${scene}.${ext}`,3600,3600),
      checkImage(`geste${scene}-mobile.${ext}`,2304,2304),
    ]),
  ]),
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
for (const id of ["01", "02", "03", "04", "05", "06"]) {
  const name = "histoire-" + id;
  for (const width of [720,1280]) {
    for (const ext of ["webp","avif"]) await checkImage(`${name}-${width}.${ext}`, width, width * 3/4);
  }
  for (const suffix of ["","-mobile"]) {
    for (const codec of ["", "-av1"]) {
      const file = `public/films/${name}${suffix}${codec}.mp4`;
      const { size } = await stat(file);
      if (!size || size > (suffix ? 600_000 : 1_100_000)) throw new Error("Unexpected scene size for " + file);
    }
  }
}
for (const lang of ["fr","en"]) {
  const name = lang === "en" ? "le-livre-en" : "le-livre";
  for (const suffix of ["","-mobile"]) {
    for (const codec of ["", "-av1"]) {
      const file = `public/films/${name}${suffix}${codec}.mp4`;
      const film = await stat(file);
      const limit = codec ? (suffix ? 3_000_000 : 4_600_000) : (suffix ? 5_500_000 : 9_000_000);
      if (!film.size || film.size > limit) throw new Error("Unexpected short film size for " + file);
    }
  }
  const cues = await readFile(`public/sous-titres/livre-${lang}.vtt`, "utf8");
  const [signature, ...blocks] = cues.trim().split("\n\n");
  let end = 0;
  for (const block of blocks) {
    const times = /^00:00:(\d{2}\.\d{3}) --> 00:00:(\d{2}\.\d{3})\n\[.+\]$/.exec(block);
    if (!times || Number(times[1]) < end || Number(times[2]) <= Number(times[1])) {
      throw new Error("Invalid short film cue for " + lang + " " + block);
    }
    end = Number(times[2]);
  }
  if (signature !== "WEBVTT" || blocks.length !== 18 || end !== 55 || cues.includes(";")) {
    throw new Error("Check the short film captions for " + lang);
  }
}
console.log("Local fonts, gouache landscapes, illustrated sequences, silent scenes, loops and captioned short films verified.");
