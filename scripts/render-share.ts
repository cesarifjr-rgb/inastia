import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { bookplate, lettering } from "../src/brand.ts";

// Only local media is used, in the same optical scale as the homepage.
const uri = async (path: string, type: string): Promise<string> =>
  `data:${type};base64,${(await readFile("public/" + path)).toString("base64")}`;
const [display, coast, bird, grain] = await Promise.all([
  uri("fonts/fraunces.woff2", "font/woff2"),
  uri("images/cap-jour-1920.webp", "image/webp"),
  uri("images/goeland.webp", "image/webp"),
  uri("images/grain.webp","image/webp"),
]);
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
  for (const locale of ["fr", "en"]) {
    const fr = locale === "fr";
    await page.setContent(`<!doctype html><html lang="${locale}"><meta charset="utf-8">
    <style>
      @font-face{font-family:Fraunces;src:url(${display})}
      body{margin:0;background:#fcf8ef;color:#102e80;height:630px;overflow:hidden;text-align:center}
      body:before{content:"";position:absolute;inset:0;opacity:.1;background:url(${grain})}
      .plate{width:48px;display:block;margin:10px auto 8px}
      section{position:relative;width:1200px;height:512px;overflow:hidden}
      img{width:100%;display:block}
      h1{position:absolute;inset:209px 0 auto;margin:0;font:425 27px/1.17 Fraunces;letter-spacing:-.02em}
      .signature{display:block;position:absolute;inset:28px 0 auto;margin:auto;width:638px;rotate:-1deg}
      i{position:absolute;top:125px;right:216px;width:50px;aspect-ratio:6/5;background:url(${bird}) 0 0/5500% 100%}
      i+i{top:69px;right:191px;rotate:-3deg;scale:.63;background-position:calc(100% * 19 / 54) 0}
      p{margin:0;font:450 22px/59px Fraunces}
      b{color:#c3331f;margin:0 .55em}
    </style><body>${bookplate}<section><img src="${coast}" alt="">
      ${lettering}<h1>${fr ? "Conciergerie familiale en Corse" : "Family-run property care in Corsica"}</h1>
      <i></i><i></i></section><p>Ghisonaccia<b>✳</b>Porto-Vecchio</p></body></html>`);
    await page.evaluate(async () => { await document.fonts.ready; await document.images[0]?.decode(); });
    await sharp(await page.screenshot()).resize(1200,630)
      .png({ palette:true, colours:256, effort:10, compressionLevel:9 })
      .toFile(`public/images/inastia-share${fr ? "" : "-en"}.png`);
  }
} finally {
  await browser.close();
}

const plate = (attributes:string) => bookplate.replace('class="plate"', attributes)
  .replace("currentColor","#fff6d9");
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="180" height="180">
  <rect width="64" height="64" rx="12" fill="#102e80"/>
  ${plate('x="5" y="7" width="54" height="49"')}
</svg>`;
const brand = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" fill="#102e80"/>
  ${plate('x="153" y="92" width="206" height="177"')}
  ${lettering.replace('class="signature"', 'x="48" y="300" width="416" height="104"').replace("currentColor", "#fff6d9").replace("#e63b20","#ffac43")}
</svg>`;
await Promise.all([
  writeFile("public/favicon.svg", icon + "\n"),
  sharp(Buffer.from(icon)).png().toFile("public/apple-touch-icon.png"),
  sharp(Buffer.from(brand)).png().toFile("public/logo-brand.png"),
]);
console.log("Social cards and Inastia signature rendered locally.");
