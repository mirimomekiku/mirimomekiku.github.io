import { test, expect } from "@playwright/test";

test("animated layout keeps fixed controls inside a touch viewport", async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  await page.goto("/");
  await expect(page.locator(".chat-input")).toHaveCount(0);
  await expect(page.locator(".cmdbar")).toBeInViewport({ ratio: 1 });
  /* the about card no longer opens on load */
  await expect(page.locator(".about-card")).toHaveCount(0);
  await page.getByRole("button", { name: "About me" }).tap();
  await expect(page.locator(".theme-toggle")).toBeInViewport({ ratio: 1 });
  await expect(page.locator(".about-card")).toBeInViewport({ ratio: 1 });
  await page.getByRole("button", { name: "Open chat" }).tap();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.getByLabel("Ask a question").fill("where are you based");
  await page.getByRole("button", { name: "Send", exact: true }).tap();
  await expect(page.locator(".msg.bot").last()).toContainText("Cagayan de Oro", { timeout: 8000 });
  await expect(page.locator(".chat-input")).toBeInViewport({ ratio: 1 });
  await page.close();
});

for (const width of [320, 390, 540, 768, 860]) {
  test(`hero, tiles and bottom bar fit a ${width}px mobile viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const cards = await page.locator(".bento .tile").evaluateAll((elements) =>
      elements.map((element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        return { x, y, width, height };
      }),
    );
    for (const [index, card] of cards.entries()) {
      expect(card.x).toBeGreaterThanOrEqual(0);
      expect(card.x + card.width).toBeLessThanOrEqual(width);
      for (const other of cards.slice(index + 1)) {
        expect(
          card.x + card.width <= other.x || other.x + other.width <= card.x ||
          card.y + card.height <= other.y || other.y + other.height <= card.y,
        ).toBe(true);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.getByRole("button", { name: "Open chat" }).click();
    await page.getByLabel("Ask a question").fill("where are you based");
    await page.getByRole("button", { name: "Send", exact: true }).click();
    await expect(page.locator(".msg.bot").last()).toContainText("Cagayan de Oro");
    const dock = await page.locator("#chatwin").boundingBox();
    expect(dock!.x).toBeGreaterThanOrEqual(0);
    expect(dock!.y).toBeGreaterThanOrEqual(0);
    expect(dock!.x + dock!.width).toBeLessThanOrEqual(width);
    expect(dock!.y + dock!.height).toBeLessThanOrEqual(800);
  });
}

test("portfolio renders the hero and curated projects", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("apps people love");
  /* cards are laid out in columns, so compare the featured set rather than DOM order */
  await expect(page.locator("#work .featured h3")).toHaveCount(4);
  expect((await page.locator("#work .featured h3").allTextContents()).map((s) => s.trim()).sort()).toEqual([
    "AdaptiveHub LMS",
    "Adaptive Station",
    "Checkpoint",
    "Whipo",
  ].sort());
  await expect(page.locator(".card")).toHaveCount(15);
  for (const added of ["Essentiel Mobile", "Yurlungr", "Bigkas"])
    await expect(page.getByRole("heading", { name: added, exact: true })).toHaveCount(1);
  for (const removed of [
    "Crest Document Control",
    "EDUCENTRA",
    "SwitchDeals",
    "PSDrops",
    "TheoryPocket",
    "Zync",
  ])
    await expect(
      page.getByRole("heading", { name: removed, exact: true }),
    ).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Adaptive Station", exact: true })).toHaveCount(1);
  await page.getByRole("button", { name: "Open AdaptiveHub LMS" }).click();
  await expect(page.locator("#d-overview").getByRole("link", { name: /Google Play/ })).toBeVisible();
  expect(errors).toEqual([]);
});

test("theme choice persists across reloads", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", /blue-eddy-icon\.svg$/);
  await page.getByRole("button", { name: "About me" }).click();
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("chat window is hidden until the bot icon is tapped", async ({ page }) => {
  await page.goto("/");
  const dock = page.getByRole("region", { name: "Ask mirimomekiku" });
  await expect(dock).toHaveCount(0);
  await page.getByRole("button", { name: "Open chat" }).click();
  await expect(dock).toBeVisible();
  await page.getByLabel("Ask a question").fill("where are you based");
  await page.keyboard.press("Enter");
  await expect(page.locator(".msg.bot").last()).toContainText("Cagayan de Oro", {
    timeout: 8000,
  });
  await page.getByRole("button", { name: "Close chat" }).click();
  await expect(dock).toHaveCount(0);
});

test("landing intro plays by itself, then reveals the main screen", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator(".landing")).toBeVisible();
  await expect(page.locator(".landing-name")).toHaveAttribute("aria-label", "mirimomekiku");
  await expect(page.locator(".landing")).toHaveCount(0, { timeout: 15000 });
  await expect(page.locator(".cmdbar")).toBeInViewport({ ratio: 1 });
  await expect(page.locator(".about-card")).toHaveCount(0);
});

test("proof strip, stories and the about card CV link", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  /* nothing is open by default; the stories live in the Selected work tab of each role */
  await expect(page.locator(".exp-item.open")).toHaveCount(0);
  await page.locator(".exp-more").first().click();
  await page.getByRole("tab", { name: /Selected work/ }).first().click();
  await expect(page.locator(".story")).toHaveCount(2);
  await expect(page.locator(".heat > i")).toHaveCount(222);
  await expect(page.getByRole("link", { name: /CV \(PDF\)/ })).toHaveCount(0);
  await page.getByRole("button", { name: "About me" }).click();
  await expect(page.getByRole("link", { name: "CV" })).toHaveAttribute("href", "/jhon-lloyd-viernes-cv.pdf");
  await page.keyboard.press("Escape");
  await expect(page.locator(".about-card")).toHaveCount(0);
  await expect(page.locator(".exp-list")).toContainText("CK Publishing");
});

test("key 3 opens the notes screen", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.keyboard.press("3");
  await expect(page.getByRole("heading", { name: "How I work" })).toBeVisible();
  await expect(page.locator(".habit-row")).toHaveCount(6);
  await page.getByRole("button", { name: "Expand all" }).click();
  await expect(page.locator(".habit-row.open")).toHaveCount(6);
  await page.getByRole("button", { name: "Contact" }).click();
  await expect(page.getByRole("link", { name: /CV \(PDF\)/ })).toBeVisible();
});

test("chat answers about performance and CK Publishing", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Open chat" }).click();
  await page.getByLabel("Ask a question").fill("what performance work have you done");
  await page.keyboard.press("Enter");
  await expect(page.locator(".msg.bot").last()).toContainText("185 queries to 29", { timeout: 8000 });
  await page.getByLabel("Ask a question").fill("tell me about Essentiel");
  await page.keyboard.press("Enter");
  await expect(page.locator(".msg.bot").last()).toContainText("Essentiel", { timeout: 8000 });
});

test("checkpoint is pinned first on work and the brand tab opens bundled boards", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".cp-feature")).toHaveCount(0);
  const pinned = await page.locator("#work .featured h3").allTextContents();
  expect(pinned.map((t) => t.trim())).toContain("Checkpoint");
  /* desktop splits work | personal; Checkpoint leads the personal column */
  await expect(page.locator(".split-col")).toHaveCount(2);
  const firstPersonal = await page.locator(".split-col.personal .card h3").first().textContent();
  expect(firstPersonal?.trim()).toBe("Checkpoint");
  await expect(page.locator(".split-col.personal .card")).toHaveCount(4);
  /* each column lays its projects out two across (2x2 for personal) */
  const xs = await page.locator(".split-col.personal .card").evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return r.x + r.width / 2; }));
  const mid = (Math.min(...xs) + Math.max(...xs)) / 2;
  expect(xs.filter((x) => x < mid)).toHaveLength(2);
  expect(xs.filter((x) => x >= mid)).toHaveLength(2);
  await expect(page.locator(".split-col:not(.personal) .card")).toHaveCount(11);
  await page.keyboard.press("4");
  await expect(page.locator("#brand")).toBeVisible();
  await expect(page.getByRole("tab", { name: /Checkpoint/ }).first()).toHaveAttribute("aria-selected", "true");
  await expect(page.locator(".bk-palette li")).toHaveCount(6);
  await page.getByRole("tab", { name: "Brand board" }).click();
  const frame = page.frameLocator('iframe[title="Checkpoint brand board"]');
  await expect(frame.locator("body")).toContainText("Checkpoint");
  await page.getByRole("tab", { name: "Construction canvas" }).click();
  await expect(page.locator('iframe[title="Checkpoint construction canvas"]')).toHaveAttribute("src", /\/brand-boards\/checkpoint\/canvas\/index\.html/);
  await page.getByRole("tab", { name: /Bigkas/ }).first().click();
  await expect(page.locator(".bk-status")).toContainText("Draft");
  await page.keyboard.press("5");
  await expect(page.locator("#art")).toBeVisible();
});

test("chat answers about checkpoint and branding", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Open chat" }).click();
  await page.getByLabel("Ask a question").fill("tell me about checkpoint");
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await expect(page.locator(".msg.bot").last()).toContainText("Expo");
});

test("brand tab is hidden on mobile and a #brand link falls back to work", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#brand");
  await expect(page.getByRole("button", { name: "Brand", exact: true })).toHaveCount(0);
  await expect(page.locator("#brand")).toBeHidden();
  await expect(page.locator("#work")).toBeVisible();
});

test("on phones work stacks and personal is a 2x2 grid; the split is hidden", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".split")).toHaveCount(0);
  const cards = page.locator(".personal-grid .card");
  await expect(cards).toHaveCount(4);
  /* cards are slightly tilted, so compare which half of the screen each centre sits in */
  const centres = await cards.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return r.x + r.width / 2; }));
  expect(centres.filter((x) => x < 195)).toHaveLength(2);
  expect(centres.filter((x) => x >= 195)).toHaveLength(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
