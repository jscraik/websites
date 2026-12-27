import { expect, test } from "../helpers/test";
import { preparePage } from "../helpers/visual";

test("the Work page says what each project proves, Skills SDK first", async ({ page }) => {
  await preparePage(page, "/proof/");
  const projects = page.locator(".home-project");
  await expect(projects.locator("h2")).toHaveText(["Skills SDK", "SkillsProof", "Brand guide"]);
  for (const project of await projects.all()) {
    await expect(project.locator("dt")).toHaveText(["My part", "What you can check", "Not yet"]);
  }
  // The brand guide is unpublished, so nothing may link to it.
  await expect(page.locator(".home-project--brand-guide a")).toHaveCount(0);
  await expect(page.locator(".home-index h3 a")).toHaveText(["CLI Tools", "Proof Log"]);
});

test("the Work page fits every width and keeps 44px links", async ({ page }) => {
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await preparePage(page, "/proof/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
    for (const link of await page.locator(".home-page a").all()) {
      expect((await link.boundingBox())!.height, `${width}px link height`).toBeGreaterThanOrEqual(44);
    }
  }
});
