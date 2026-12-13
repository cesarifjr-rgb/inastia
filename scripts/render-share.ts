import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { bookplate, lettering } from "../src/brand.ts";

// Only local media is used, in the same optical scale as the homepage.
const uri = async (path: string, type: string): Promise<string> =>
  `data:${type};base64,${(await readFile("public/" + path)).toString("base64")}`;
const [display, coast, bird, grain] = await Promise.all([
  uri("fonts/fraunces.woff2", "font/woff2"),
  uri("images/cap-jour-1672.webp", "image/webp"),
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
      body{margin:0;background:linear-gradient(#c6e3f9,#eff3f2);color:#102e80;height:630px;overflow:hidden;text-align:center}
      body:before{content:"";position:absolute;inset:0;opacity:.16;background:url(${grain})}
      h1{margin:0;padding:22px 0 12px;font:425 29px/1.2 Fraunces;letter-spacing:-.028em}
      .signature{display:block;margin:1px auto 0;width:748px;rotate:-1.3deg}
      .plate{width:53px;position:absolute;top:34px;left:39px}
      section{position:relative;margin:-64px auto 0;width:820px}
      img{width:100%;display:block;position:relative}
      section:before{content:"";position:absolute;inset:73% -5% 2%;background:radial-gradient(ellipse at 51% 58%,#06123591,#0b244c47 38%,#19366920 51%,transparent 69%);filter:blur(12px);rotate:1.6deg}
      i{position:absolute;top:178px;right:131px;width:58px;height:44.56px;background:url(${bird}) 39.131% 0/2400% 100%;opacity:.8;rotate:12deg}
      i+i{top:116px;right:85px;rotate:-6deg;scale:.62;background-position:13.04348% 0}
      i+i+i{top:196px;right:auto;left:122px;rotate:-7deg;scale:-.72 .72;background-position:65.217% 0}
    </style><body>${bookplate}<h1>${fr ? "Conciergerie familiale en Corse" : "Family-run property care in Corsica"}</h1>
      ${lettering}<section><img src="${coast}" alt=""></section><i></i><i></i><i></i></body></html>`);
    await page.evaluate(async () => { await document.fonts.ready; await document.images[0]?.decode(); });
    await sharp(await page.screenshot()).resize(1200,630)
      .png({ palette:true, colours:256, effort:10, compressionLevel:9 })
      .toFile(`public/images/inastia-share${fr ? "" : "-en"}.png`);
  }
} finally {
  await browser.close();
}

const plate = (attributes:string) => bookplate.replace('class="plate"', attributes)
  .replace("currentColor","#fff6d9").replace('2.1"', '2.6"');
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="180" height="180">
  <rect width="64" height="64" rx="12" fill="#102e80"/>
  ${plate('x="5" y="7" width="54" height="49"')}
</svg>`;
const brand = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" fill="#102e80"/>
  ${plate('x="153" y="92" width="206" height="177"')}
  ${lettering.replace('class="signature"', 'x="48" y="300" width="416" height="104"').replace("currentColor", "#fff6d9").replace("#e63b20","#fc672f")}
</svg>`;
await Promise.all([
  writeFile("public/favicon.svg", icon + "\n"),
  sharp(Buffer.from(icon)).png().toFile("public/apple-touch-icon.png"),
  sharp(Buffer.from(brand)).png().toFile("public/logo-brand.png"),
]);
console.log("Social cards and Inastia signature rendered locally.");
