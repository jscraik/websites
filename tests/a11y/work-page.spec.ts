import { expect, test } from "../helpers/test";
import { preparePage } from "../helpers/visual";

test("the Work page says what each project proves, Skills SDK first", async ({ page }) => {
  await preparePage(page, "/proof/");
  const projects = page.locator(".work-entry");
  await expect(projects.locator("h2")).toHaveText(["Skills SDK", "SkillsProof", "Brand guide", "CLI Tools"]);
  for (const project of await projects.all()) {
    const labels = await project.getAttribute("id") === "cli-tools"
      ? ["My part", "Made with", "Status"]
      : ["My part", "What you can check", "Not yet"];
    await expect(project.locator("dt")).toHaveText(labels);
  }
  // The brand guide is unpublished, so nothing may link to it.
  await expect(page.locator("#brand-guide a")).toHaveCount(0);
  await expect(page.locator("#cli-tools h2")).toHaveText("CLI Tools");
});

test("the Work page fits every width and keeps 44px links", async ({ page }) => {
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await preparePage(page, "/proof/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
    for (const link of await page.locator(".work-page a:visible").all()) {
      expect((await link.boundingBox())!.height, `${width}px link height`).toBeGreaterThanOrEqual(44);
    }
  }
});
