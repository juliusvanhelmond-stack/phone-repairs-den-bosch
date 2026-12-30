/**
 * Writes the privacy statement (src/content/juridisch/privacyverklaring.md) to its PDF, on the PDF's original address.
 * Run `npm run content && npx tsx scripts/content/privacy-pdf.ts` after changing the text.
 * The terms PDF is the shop's own file and is replaced by hand.
 */
import { readFileSync } from "node:fs";
import { chromium } from "playwright";

async function main() {
  const doc = JSON.parse(readFileSync("src/data/generated/legal.json", "utf8")).privacyverklaring;
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><html lang="nl"><head><title>${doc.title} Phone Repairs</title><style>
    body{font:11pt/1.5 "Open Sans",Arial,sans-serif;color:#1d1d1f}h1{font-size:22pt;margin:0}h2{font-size:14pt;margin:1.6em 0 .4em;color:#106f31;break-after:avoid}
    h3{font-size:11.5pt;margin:1.2em 0 .3em;break-after:avoid}p,ul,ol{margin:.5em 0}a{color:#106f31}table{width:100%;border-collapse:collapse;margin:.8em 0}
    th,td{text-align:left;vertical-align:top;padding:5pt 8pt 5pt 0;border-bottom:1px solid #bbb}tr{break-inside:avoid}</style></head>
    <body><h1>${doc.title} Phone Repairs</h1><p>${doc.version}</p>${doc.bodyHtml}</body></html>`);
  await page.pdf({
    path: `public${doc.pdf}`,
    format: "A4",
    tagged: true,
    margin: { top: "20mm", bottom: "20mm", left: "20mm", right: "20mm" },
    displayHeaderFooter: true,
    headerTemplate: "<span></span>",
    footerTemplate: '<div style="font:8pt Arial;width:100%;text-align:center;color:#6e6e73">Phone Repairs, privacyverklaring, pagina <span class="pageNumber"></span> van <span class="totalPages"></span></div>',
  });
  await browser.close();
}

main();
