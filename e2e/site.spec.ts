import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE_URL = pathToFileURL(
  path.join(ROOT, "dist", "site", "index.html"),
).href;

const OVERFLOW_WIDTHS = [320, 375, 768, 1440] as const;
const AXE_WIDTHS = [375, 768, 1440] as const;

test("no console errors and no requests leave file or data schemes", async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  const externalRequests: string[] = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text());
    }
  });
  page.on("pageerror", (error) => {
    consoleErrors.push(error.message);
  });
  page.on("request", (request) => {
    const url = request.url();
    if (!url.startsWith("file://") && !url.startsWith("data:")) {
      externalRequests.push(url);
    }
  });

  await page.goto(SITE_URL, { waitUntil: "load" });
  expect(externalRequests).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test("no horizontal overflow at key widths", async ({ page }) => {
  await page.goto(SITE_URL, { waitUntil: "load" });

  for (const width of OVERFLOW_WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.evaluate(() => {
      return (
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
      );
    });
    expect(overflow, `overflow detected at ${width}px`).toBe(false);
  }
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`axe passes with zero violations in ${colorScheme} theme`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      colorScheme,
      reducedMotion: "reduce",
    });
    try {
      const page = await context.newPage();
      await page.goto(SITE_URL, { waitUntil: "load" });
      await page.evaluate(async () => {
        await document.fonts.ready;
      });

      for (const width of AXE_WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        const results = await new AxeBuilder({ page }).analyze();
        expect(
          results.violations,
          `${colorScheme} violations at ${width}px`,
        ).toEqual([]);
      }
    } finally {
      await context.close();
    }
  });
}

test("estimator updates on input and reports no-savings clearly", async ({
  page,
}) => {
  await page.goto(SITE_URL, { waitUntil: "load" });

  const initialMonthly = await page.locator("#out-monthly").textContent();
  await page.locator("#monthly-km").fill("3000");
  const updatedMonthly = await page.locator("#out-monthly").textContent();
  expect(updatedMonthly).not.toBe(initialMonthly);
  expect(updatedMonthly).toContain("RD$");

  await page.locator("#gasoline-price").fill("150");
  await page.locator("#glp-price").fill("160");
  await expect(page.locator("#estimator-noprice")).toBeVisible();
  await expect(page.locator("#out-payback")).toHaveText("—");
  await expect(page.locator("#out-gasoline")).toContainText("RD$");
  await expect(page.locator("#out-glp")).toContainText("RD$");
});

test("quote form rejects empty fields and builds WhatsApp link when valid", async ({
  page,
}) => {
  await page.goto(SITE_URL, { waitUntil: "load" });

  await page.locator('#quote-form button[type="submit"]').click();
  await expect(page.locator("#error-name")).toBeVisible();
  await expect(page.locator("#error-phone")).toBeVisible();
  await expect(page.locator("#error-vehicle")).toBeVisible();
  await expect(page.locator("#error-service")).toBeVisible();
  await expect(page.locator("#quote-success")).toBeHidden();

  await page.locator("#quote-name").fill("Carlos Pérez");
  await page.locator("#quote-phone").fill("+1 (829) 555-0100");
  await page.locator("#quote-vehicle").fill("Toyota Hilux 2020");
  await page.locator("#quote-service").selectOption("Conversión a GLP");
  await page.locator("#quote-message").fill("Recorro 2,000 km al mes");
  await page.locator('#quote-form button[type="submit"]').click();

  await expect(page.locator("#quote-success")).toBeVisible();
  const href = await page.locator("#whatsapp-link").getAttribute("href");
  expect(href).not.toBeNull();
  expect(href).toContain("https://wa.me/18095550100?text=");
  expect(href).toContain(encodeURIComponent("Toyota Hilux 2020"));
});

test("mobile menu closes after clicking a link and on Escape", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(SITE_URL, { waitUntil: "load" });

  const menu = page.locator(".nav-mobile");
  const summary = menu.locator("summary");

  await summary.click();
  await expect(menu).toHaveAttribute("open", "");
  await menu.locator('a[href="#services"]').click();
  await expect(menu).not.toHaveAttribute("open", "");

  await summary.click();
  await expect(menu).toHaveAttribute("open", "");
  await page.keyboard.press("Escape");
  await expect(menu).not.toHaveAttribute("open", "");
});

test("respects system dark preference until user toggles", async ({
  browser,
}) => {
  const context = await browser.newContext({
    colorScheme: "dark",
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    await page.goto(SITE_URL, { waitUntil: "load" });

    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator(".theme-toggle")).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await page.locator(".theme-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(page.locator(".theme-toggle")).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  } finally {
    await context.close();
  }
});
