import { expect, test } from "../helpers/test";
import { preparePage } from "../helpers/visual";

test("the Skills SDK case study shows one fault before and after its fix", async ({ page }) => {
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await preparePage(page, "/work/skills-sdk/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
    for (const link of await page.locator(".case-page a").all()) {
      expect((await link.boundingBox())!.height, `${width}px link height`).toBeGreaterThanOrEqual(44);
    }
  }
  const results = page.locator(".case-results figure");
  await expect(results.first()).toContainText('"status": "pass"');
  await expect(results.last()).toContainText('"status": "blocked"');
  await expect(page.getByRole("link", { name: "Read the fix on GitHub" })).toHaveAttribute("href", "https://github.com/jscraik/skills-sdk/pull/241");
  await expect(page.getByRole("link", { name: "Next case study: SkillsProof" })).toHaveAttribute("href", "/work/skillsbar/");
});

test("the SkillsProof case study shows an old result being refused", async ({ page }) => {
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await preparePage(page, "/work/skillsbar/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
    for (const link of await page.locator(".case-page a").all()) {
      expect((await link.boundingBox())!.height, `${width}px link height`).toBeGreaterThanOrEqual(44);
    }
  }
  const results = page.locator(".case-results figure");
  await expect(results.first()).toContainText("Passed");
  await expect(results.last()).toContainText("Stale");
  await expect(page.getByRole("link", { name: "Read the fix on GitHub" })).toHaveAttribute("href", "https://github.com/jscraik/skillsproof/pull/39");
});

test("the CLI Tools case study shows a failed trial being reported", async ({ page }) => {
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await preparePage(page, "/work/cli-proof-series/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
    for (const link of await page.locator(".case-page a").all()) {
      expect((await link.boundingBox())!.height, `${width}px link height`).toBeGreaterThanOrEqual(44);
    }
  }
  const results = page.locator(".case-results figure");
  await expect(results.first()).toContainText("exit code 0");
  await expect(results.last()).toContainText("exit code 4");
  await expect(page.getByRole("link", { name: "Read the fix on GitHub" })).toHaveAttribute("href", /jscraik\/rSearch\/commit\/7243a89/);
});
