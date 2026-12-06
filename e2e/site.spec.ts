import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/* --------------------------- locale routing --------------------------- */

test.describe("locale routing", () => {
  test.use({ locale: "nl-NL", extraHTTPHeaders: { "accept-language": "nl-NL,nl;q=0.9" } });

  test("a Dutch browser lands on /nl", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/nl$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "nl");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("verhuurde woning");
  });
});

test("an English browser lands on /en", async ({ browser }) => {
  const ctx = await browser.newContext({
    locale: "en-GB",
    extraHTTPHeaders: { "accept-language": "en-GB,en;q=0.9" },
  });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await ctx.close();
});

test("the language switch keeps the visitor on the same page (localized slug)", async ({ page, isMobile }) => {
  await page.goto("/nl/hoe-het-werkt");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Vier stappen");

  const switcher = page.getByRole("navigation", { name: /kies een taal/i }).first();
  await switcher.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/en\/how-it-works$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Four steps");

  await page.getByRole("navigation", { name: /choose language/i }).first().getByRole("link", { name: "Nederlands" }).click();
  await expect(page).toHaveURL(/\/nl\/hoe-het-werkt$/);
  void isMobile;
});

test("unknown URLs render the localized 404", async ({ page }) => {
  const res = await page.goto("/en/does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("find that page");
});

/* ------------------------------ lead form ------------------------------ */

async function fillStep1(page: Page) {
  await page.getByLabel("Type of property").selectOption("house");
  await page.getByLabel("Postcode").fill("1234 AB");
  await page.getByLabel("Street").fill("Teststraat");
  await page.getByLabel("House number").fill("12");
  await page.getByLabel("City").fill("Utrecht");
}

test.describe("owner lead form (EN)", () => {
  test("shows localized validation errors and does not advance", async ({ page }) => {
    await page.goto("/en/sell");
    await page.getByRole("button", { name: "Next", exact: true }).click();
    // Next's route announcer is also role="alert", so scope to the form's own message.
    await expect(page.getByRole("alert").filter({ hasText: "Please check the highlighted fields." })).toBeVisible();
    await expect(page.getByText("Please fill in this field.").first()).toBeVisible();
    await expect(page.getByText("Step 1 of 3")).toBeVisible();
  });

  test("rejects a malformed postcode on step 1", async ({ page }) => {
    await page.goto("/en/sell");
    await fillStep1(page);
    await page.getByLabel("Postcode").fill("nope");
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await expect(page.getByText("Enter a Dutch postcode like 1234 AB.")).toBeVisible();
    await expect(page.getByText("Step 1 of 3")).toBeVisible();
  });

  test("completes all three steps and lands on the thank-you page", async ({ page }) => {
    await page.goto("/en/sell?type=apartment&postal=5611AB");
    await expect(page.getByLabel("Type of property")).toHaveValue("apartment");
    await expect(page.getByLabel("Postcode")).toHaveValue("5611AB");

    await page.getByLabel("Street").fill("Teststraat");
    await page.getByLabel("House number").fill("7");
    await page.getByLabel("City").fill("Eindhoven");
    await page.getByRole("button", { name: "Next", exact: true }).click();

    await expect(page.getByText("Step 2 of 3")).toBeVisible();
    await page.getByLabel("Current occupancy").selectOption("fully");
    await page.getByLabel(/Total monthly rent/).selectOption("1000-1500");
    await page.getByLabel("When would you like to sell?").selectOption("1-3m");
    await page.getByRole("button", { name: "Next", exact: true }).click();

    await expect(page.getByText("Step 3 of 3")).toBeVisible();
    await page.getByLabel("Full name").fill("Test Owner");
    await page.getByLabel("Email address").fill("test.owner@example.com");
    await page.getByLabel("Phone number").fill("+31 6 12345678");
    await page.getByRole("checkbox").check();

    await page.waitForTimeout(2800); // humans need > 2.5 s; the server drops faster submits
    await page.getByRole("button", { name: "Send my request" }).click();

    await expect(page).toHaveURL(/\/en\/thank-you$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Thank you");
  });

  test("hero quick-start hands over to the full form", async ({ page }) => {
    await page.goto("/en");
    await page.getByLabel("What would you like to sell?").selectOption("building");
    await page.getByLabel("Postcode").first().fill("3011 AA");
    await page.getByRole("button", { name: "Start my request" }).click();
    await expect(page).toHaveURL(/\/en\/sell\?/);
    await expect(page.getByLabel("Type of property")).toHaveValue("building");
  });
});

/* ----------------------------- accessibility ----------------------------- */

const PAGES = [
  "/nl",
  "/en",
  "/nl/verkopen",
  "/en/sell",
  "/en/how-it-works",
  "/en/what-we-buy",
  "/en/about",
  "/en/faq",
  "/nl/contact",
  "/en/privacy",
  "/en/legal-notice",
  "/en/thank-you",
];

/* ------------------------------ responsive ------------------------------ */

const ALL_PAGES = [
  "/nl", "/nl/verkopen", "/nl/hoe-het-werkt", "/nl/wat-we-kopen", "/nl/over-ons",
  "/nl/veelgestelde-vragen", "/nl/contact", "/nl/privacy", "/nl/juridisch", "/nl/bedankt",
  "/en", "/en/sell", "/en/how-it-works", "/en/what-we-buy", "/en/about",
  "/en/faq", "/en/contact", "/en/privacy", "/en/legal-notice", "/en/thank-you",
];

for (const width of [320, 375, 768, 1024, 1280, 1440]) {
  test(`no horizontal overflow at ${width}px on any page`, async ({ page, isMobile }) => {
    test.skip(isMobile, "viewport widths are driven explicitly here; run once on the desktop project");
    await page.setViewportSize({ width, height: 900 });
    const overflowing: string[] = [];
    for (const path of ALL_PAGES) {
      await page.goto(path);
      const { scrollWidth, innerWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      if (scrollWidth > innerWidth) overflowing.push(`${path} (${scrollWidth} > ${innerWidth})`);
    }
    expect(overflowing).toEqual([]);
  });
}

for (const path of PAGES) {
  test(`axe: no serious or critical violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(
      serious.map((v) => `${v.id}: ${v.help} -> ${v.nodes.map((n) => n.html.slice(0, 160)).join(" | ")}`),
    ).toEqual([]);
  });
}

