import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STANDALONE_PATH = path.join(
  ROOT,
  "dist",
  "wander-auto-gas-standalone.html",
);
const PDF_PATH = path.join(ROOT, "dist", "wander-auto-gas.pdf");

async function main(): Promise<void> {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.emulateMedia({
      media: "print",
      colorScheme: "light",
      reducedMotion: "reduce",
    });
    await page.goto(pathToFileURL(STANDALONE_PATH).href, {
      waitUntil: "load",
    });
    await page.evaluate(async () => {
      document.documentElement.dataset.theme = "light";
      const items = document.querySelectorAll<HTMLDetailsElement>(".faq-item");
      for (const item of items) {
        item.open = true;
      }
      await document.fonts.ready;
    });
    await page.pdf({
      path: PDF_PATH,
      format: "Letter",
      printBackground: true,
      margin: {
        top: "10mm",
        right: "10mm",
        bottom: "10mm",
        left: "10mm",
      },
    });
    console.log(`Wrote ${PDF_PATH}`);
  } finally {
    await browser.close();
  }
}

await main();
