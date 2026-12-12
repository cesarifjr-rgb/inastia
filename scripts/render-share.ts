import { chromium } from "@playwright/test";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { horizon } from "../src/art.ts";

// Render the actual site typefaces locally, including the display optical size.
const uri = async (path: string, type: string): Promise<string> =>
  `data:${type};base64,${(await readFile("public/" + path)).toString("base64")}`;
const font = (name: string) => uri("fonts/" + name + ".woff2", "font/woff2");
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<!doctype html><html lang="fr"><meta charset="utf-8">
    <style>
      @font-face{font-family:Newsreader;src:url(${await font("newsreader-normal")})}
      @font-face{font-family:Newsreader;font-style:italic;src:url(${await font("newsreader-italic")})}
      @font-face{font-family:Hanken;src:url(${await font("hanken")});font-weight:100 900}
      body{margin:0;padding:64px;background:#f8f3e9;color:#12394a;font:400 38px Newsreader}
      img{position:absolute;inset:0 0 0 auto;width:1040px;height:630px;object-fit:cover;object-position:center;z-index:-1;mask-image:linear-gradient(90deg,transparent 10%,#0001 34%,#000 52%)}
      header{display:flex;align-items:center;gap:16px;letter-spacing:.07em}
      svg{width:55px;color:#a66f24;margin-top:-5px}
      h1{font:400 96px/.96 Newsreader;margin:118px 0 64px -.03em;letter-spacing:-.035em}
      em{display:block;color:#175360}
      footer{font:500 24px Hanken}
    </style><body><img src="${await uri("images/rivage-1320.webp", "image/webp")}" alt="">
    <header>${horizon} INASTIA</header>
    <h1>Votre location<em>en Corse.</em></h1><footer>Conciergerie familiale &nbsp; · &nbsp; inastia.fr</footer></body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await mkdir("public/images", { recursive: true });
  await sharp(await page.screenshot())
    .png({ palette: true, colours: 256, effort: 10, compressionLevel: 9 })
    .toFile("public/images/inastia-share.png");
} finally {
  await browser.close();
}

const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="180" height="180">
<rect width="64" height="64" rx="12" fill="#12394a"/>
${horizon.replace('class="horizon"', 'x="3" y="10" width="58" height="46"').replace('currentColor','#f9d38c').replace('1.6"', '2.2"')}
</svg>`;
await writeFile("public/favicon.svg", icon + "\n");
await sharp(Buffer.from(icon)).png().toFile("public/apple-touch-icon.png");
console.log("Social card, favicon and touch icon rendered locally.");
