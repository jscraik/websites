import { expect, test } from "../helpers/test";

test("footer groups identity and links without excess spacing or overlap", async ({ page }) => {
  for (const width of [390, 853, 1440]) {
    await page.setViewportSize({ width, height: 867 });
    await page.goto("/demos/skillsbar/");
    await expect(page.locator("html"), "the editorial footer rules apply").toHaveClass(/\beditorial-theme\b/);
    await page.evaluate(() => document.fonts.ready);
    const footer = page.locator(".site-footer");
    await footer.scrollIntoViewIfNeeded();
    const card = (await footer.locator(".footer-profile-card").boundingBox())!;
    const links = (await footer.locator(".footer-links").boundingBox())!;
    const social = (await footer.locator(".footer-social-links").boundingBox())!;
    if (width <= 640) {
      expect(links.y - card.y - card.height).toBeGreaterThanOrEqual(16);
      expect(links.y - card.y - card.height).toBeLessThanOrEqual(32);
      expect(social.y).toBeGreaterThanOrEqual(links.y + links.height);
    } else if (width <= 1024) {
      expect(Math.abs(card.y + card.height / 2 - social.y - social.height / 2)).toBeLessThan(2);
      expect(card.x + card.width).toBeLessThan(social.x);
      expect(links.y).toBeGreaterThanOrEqual(card.y + card.height);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  }
});

test("visitors reach published work and hiring information before secondary content", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 1000 });
  await page.goto("/now/");
  await expect(page.locator(".case-opening")).toContainText("June 2027");
  await expect(page.locator(".case-opening")).toContainText("University Campus North Lincolnshire");
  await page.goto("/proof/");
  await expect(page.locator(".home-project h2").first()).toHaveText("Skills SDK");
  for (let iteration = 0; iteration < 3; iteration++) {
    await page.getByRole("link", { name: "Read the SkillsProof case study", exact: true }).click();
    await expect(page.locator("h1")).toHaveText("SkillsProof");
    await expect(page.getByRole("link", { name: "Try the demo", exact: true })).toHaveAttribute("href", "/demos/skillsbar/");
    await page.locator(".block-header__home").click();
    await expect(page.locator(".home-opening h1")).toBeVisible();
    await page.goto("/proof/");
  }
});

test("homepage leads with Jamie and the block header reaches every main page", async ({ page }) => {
  const navigation = page.getByRole("navigation", { name: "Primary navigation" });
  for (const width of [320, 390, 791, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("h1")).toHaveText("I find why developer tools fail and prove it.");
    await expect(page.locator(".block-header__home")).toHaveText("Jamie Scott Craik");
    await expect(page.locator(".home-opening")).toContainText("June 2027");
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
    const title = (await page.locator("h1").boundingBox())!;
    expect(title.x).toBeGreaterThanOrEqual(15);
    expect(title.x + title.width).toBeLessThanOrEqual(width - 15);
    for (const link of await navigation.getByRole("link").all()) {
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
  }
  await expect(navigation.getByRole("link", { name: "Contact", exact: true })).toHaveAttribute("href", "mailto:jscraik@brainwav.io");
  await expect(page.getByRole("navigation", { name: "Footer navigation" }).getByRole("link", { name: "Contact", exact: true })).toHaveAttribute("href", "mailto:jscraik@brainwav.io");
  for (const [label, path] of [["Work", "/proof/"], ["About", "/now/"]]) {
    const link = navigation.getByRole("link", { name: label, exact: true });
    await expect(link).toHaveAttribute("href", path);
    await link.click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(navigation.getByRole("link", { name: label, exact: true })).toHaveAttribute("aria-current", "page");
    await page.goBack({ waitUntil: "commit" });
    await expect(page).toHaveURL(/\/$/);
  }
});

test("keyboard focus on the dark footer uses the light outline", async ({ page }) => {
  await page.goto("/");
  const link = page.locator(".block-footer a").first();
  await link.focus();
  await page.keyboard.press("Tab");
  const focused = page.locator(".block-footer a:focus-visible");
  await expect(focused).toHaveCSS("outline-color", "rgb(250, 250, 248)");
  await expect(focused).toHaveCSS("outline-style", "solid");
  await expect(focused).toHaveCSS("outline-width", "2px");
});
