import { expect, test } from "../helpers/test";
import { preparePage } from "../helpers/visual";

test("visitors can reach the work, hiring details and contact links", async ({ page }) => {
  await preparePage(page, "/");
  await expect(page.locator(".opening h1")).toHaveText(/I find why\s*developer tools\s*fail and prove it\./);
  await expect(page.locator(".example h3").first()).toHaveText("Skills SDK");
  await expect(page.locator("#contact")).toContainText("June 2027");
  await expect(page.locator("footer a[href^='mailto:']")).toHaveAttribute("href", "mailto:jscraik@brainwav.io");
  await page.getByRole("navigation", { name: "Main" }).getByText("Contact").click();
  await expect(page.locator("#contact")).toBeInViewport();
  await page.locator(".opening a[href$='/now/']").click();
  await expect(page.locator(".bio-details")).toContainText("University Campus North Lincolnshire");
});

test("the shared header reaches each destination and marks the current route", async ({ page }) => {
  await preparePage(page, "/");
  const nav = page.getByRole("navigation", { name: "Main" });
  for (const [label, path] of [["Work", "/proof/"], ["About", "/now/"]]) {
    const link = nav.getByRole("link", { name: label, exact: true });
    await expect(link).toHaveJSProperty("href", new URL(path, page.url()).href);
    await link.click();
    await expect(link).toHaveAttribute("aria-current", "page");
    await page.locator("header [data-home]").click();
    await expect(page.locator(".opening h1")).toBeVisible();
  }
});

test("the keyboard opens and returns focus to its trigger", async ({ page }) => {
  await preparePage(page, "/");
  const key = page.locator("#keyboard-switch");
  const panel = page.locator("#instrument");
  await key.press("Enter");
  await expect(key).toHaveAttribute("aria-expanded", "true");
  await expect(panel).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(key).toHaveAttribute("aria-expanded", "false");
  await expect(panel).toBeHidden();
  await expect(key).toBeFocused();
});
