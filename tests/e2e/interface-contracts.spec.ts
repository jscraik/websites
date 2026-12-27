import { expect, test } from "../helpers/test";
import { preparePage } from "../helpers/visual";

test.describe("portfolio interface contracts", () => {
  test("the home page introduces Jamie, then lists Skills SDK first", async ({ page }) => {
    await preparePage(page, "/");

    await expect(page.getByRole("link", { name: "Email me about a role" })).toHaveAttribute("href", /^mailto:/);
    await expect(page.locator(".home-project h2")).toHaveText(["Skills SDK", "SkillsProof", "Brand guide"]);
    await expect(page.getByRole("link", { name: "Read the SkillsProof case study" })).toHaveAttribute("href", "/work/skillsbar/");
    // The brand guide is unpublished, so nothing may link to it.
    await expect(page.locator(".home-project--brand-guide a")).toHaveCount(0);
    await expect(page.locator(".home-index h2")).toHaveText(["Before software", "More work"]);
    await expect(page.locator(".home-index").last().getByRole("link", { name: "CLI Tools" })).toBeVisible();
    await expect(page.locator("[data-entry]")).toHaveCount(0);
  });

  test("the home page cube turns, stops on request and stays still with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await preparePage(page, "/");
    const cube = page.locator("[data-cube]");
    await cube.scrollIntoViewIfNeeded();
    await expect(cube).toHaveAttribute("data-ready", "");
    await cube.getByRole("button", { name: "Stop the cube" }).click();
    await expect(cube.getByRole("button", { name: "Spin the cube" })).toBeVisible();

    await page.emulateMedia({ reducedMotion: "reduce" });
    await preparePage(page, "/");
    await cube.scrollIntoViewIfNeeded();
    await expect(cube.getByRole("img")).toBeVisible();
    await expect(cube).not.toHaveAttribute("data-ready");
  });

  test("the project carousel moves in when a case study opens", async ({ page }) => {
    await preparePage(page, "/work/cli-proof-series/");
    const animationName = await page.locator("#work[data-entry]").evaluate((element) =>
      getComputedStyle(element).animationName
    );
    expect(animationName).toBe("page-entry-rise");
  });

  test("entry motion is disabled when reduced motion is requested", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await preparePage(page, "/work/cli-proof-series/");

    const animationNames = await page.locator("[data-entry]").evaluateAll((elements) =>
      elements.map((element) => getComputedStyle(element).animationName)
    );
    expect(animationNames).toEqual(["none"]);
  });

  // Static navigation, heading hierarchy and responsive geometry are covered by
  // tests/a11y/home-navigation.spec.ts after the approved homepage review.

  test("the shared layout publishes canonical and share-text metadata", async ({ page }) => {
    await preparePage(page, "/now/");

    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveAttribute(
      "href",
      "https://jscraik.com/now/"
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      "https://jscraik.com/now/"
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image"
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content", "https://jscraik.com/jamie-profile-640.webp"
    );
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
      "content", "Portrait of Jamie Scott Craik"
    );
    await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute(
      "content",
      "About | Jamie Scott Craik"
    );
    await expect(page.locator('meta[name="twitter:description"]')).toHaveAttribute(
      "content",
      "Jamie Scott Craik spent 22 years in the British Army. Now studying software development and looking for full-time work from June 2027."
    );
  });

  test("editorial routes keep the route rhythm and critical font hints", async ({ page }) => {
    const routeExpectations = [
      { path: "/", selector: ".home-opening__words p" },
      { path: "/now/", selector: ".case-opening__words p" },
      { path: "/contact/", selector: ".contact-page > div > p:not(.eyebrow)" },
      { path: "/proof/", selector: ".work-opening p" },
      { path: "/work/brainwav-io/", selector: ".case-work-header > p" }
    ];

    for (const route of routeExpectations) {
      await preparePage(page, route.path);

      const contract = await page.evaluate((selector) => {
        const copy = document.querySelector(selector);
        const style = copy ? getComputedStyle(copy) : null;
        const preloads = Array.from(document.querySelectorAll('link[rel="preload"][as="font"]'))
          .map((link) => link.getAttribute("href"))
          .filter((href): href is string => Boolean(href));

        return {
          copyFound: Boolean(copy),
          textWrap: style?.textWrap ?? "",
          preloads
        };
      }, route.selector);

      expect(contract.copyFound, `${route.path}: editorial copy selector`).toBe(true);
      expect(contract.textWrap, `${route.path}: editorial copy wrapping`).toBe("pretty");
      expect(contract.preloads, `${route.path}: critical font preloads`).toEqual([
        "/brand/fonts/geist-variable.woff2",
        "/brand/fonts/geist-mono-variable.woff2",
        "/brand/fonts/newsreader-variable.woff2"
      ]);
    }
  });
});
