import { expect, test } from "../helpers/test";
import { preparePage } from "../helpers/visual";

test("About puts the job goal first and fits every width", async ({ page }) => {
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await preparePage(page, "/now/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
    await expect(page.locator(".background dt").first()).toHaveText("Looking for");
    for (const link of await page.locator(".background a").all()) {
      expect((await link.boundingBox())!.height, `${width}px link height`).toBeGreaterThanOrEqual(44);
    }
  }
  await expect(page.locator(".about-roles li")).toHaveCount(7);
  await expect(page.locator("#contact-title")).toBeVisible();
  await expect(page.locator("footer a[href^='mailto:']")).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Email me about a role" })).toHaveAttribute("href", "mailto:jscraik@brainwav.io");
});
