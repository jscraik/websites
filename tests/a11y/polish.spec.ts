import { expect, test } from "../helpers/test";
import AxeBuilder from "@axe-core/playwright";
import { coreRoutes, preparePage } from "../helpers/visual";

const interactiveSelector =
  "a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)";

test.describe("UI polish contracts", () => {
  test("project headings fit the viewport gutters", async ({ page }) => {
    for (const width of [320, 393, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const slug of ["skillsbar", "skills-sdk", "cli-proof-series"]) {
        await preparePage(page, `/work/${slug}/`);
        await page.evaluate(() => document.fonts.ready);
        const failures = await page.locator("h1").evaluateAll((headings) => headings.flatMap((heading) => {
          const range = document.createRange();
          range.selectNodeContents(heading);
          return [...range.getClientRects()].filter((r) => r.width && (r.left < 16 || r.right > innerWidth - 16)).map(() => heading.textContent);
        }));
        expect(failures, `${slug} at ${width}px`).toEqual([]);
      }
    }
  });

  test("home page text has readable contrast", async ({ page }) => {
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await preparePage(page, "/");
      const results = await new AxeBuilder({ page })
        .include("main")
        .withRules(["color-contrast"])
        .analyze();
      expect(results.violations, `Home page contrast at ${width}px`).toEqual([]);
    }
  });


  test("project artwork and descriptions stay separate", async ({ page }) => {
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await preparePage(page, "/");
      const cards = page.locator(".example");
      await expect(cards).toHaveCount(4);
      for (const card of await cards.all()) {
        const art = (await card.locator(".work-art").boundingBox())!;
        const copy = (await card.locator(".summary").boundingBox())!;
        expect(art.y + art.height <= copy.y + 1 || art.x + art.width <= copy.x + 1).toBe(true);
        expect(copy.x + copy.width).toBeLessThanOrEqual(width - 15);
      }
    }
  });

  test("footer targets do not overlap at mobile, intermediate, or desktop widths", async ({ page }) => {
    for (const width of [320, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await preparePage(page, "/demos/skillsbar/");
      const overlaps = await page.locator("footer a").evaluateAll((links) => {
        const rectangles = links.map((link) => ({ label: link.getAttribute("aria-label") || link.textContent, rect: link.getBoundingClientRect() }));
        return rectangles.flatMap((left, index) => rectangles.slice(index + 1).filter((right) =>
          Math.min(left.rect.right, right.rect.right) > Math.max(left.rect.left, right.rect.left) &&
          Math.min(left.rect.bottom, right.rect.bottom) > Math.max(left.rect.top, right.rect.top)
        ).map((right) => [left.label, right.label]));
      });
      expect(overlaps, `footer targets at ${width}px`).toEqual([]);
      await expect(page.locator("footer a")).toHaveCount(4);
    }
  });

  test("homepage reading links retain 44px targets across breakpoints", async ({ page }) => {
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await preparePage(page, "/");
      const links = page.getByRole("link", { name: /case study$/i });
      await expect(links).toHaveCount(3);
      for (const link of await links.all()) {
        const bounds = await link.boundingBox();
        expect(bounds, `${width}px reading link is rendered`).not.toBeNull();
        expect(bounds!.height, `${width}px reading link target height`).toBeGreaterThanOrEqual(44);
        expect(bounds!.width, `${width}px reading link target width`).toBeGreaterThanOrEqual(44);
      }
    }
  });

  test("skip link moves focus to the shared main landmark", async ({ page }) => {
    await preparePage(page, "/");

    const skipLink = page.getByRole("link", { name: "Skip to main content" });
    await skipLink.focus();
    await expect(skipLink).toBeFocused();
    await skipLink.press("Enter");

    await expect(page.locator("#studio")).toBeFocused();
  });

  test("dark surfaces retain their own heading color", async ({ page }) => {
    await preparePage(page, "/demos/skillsbar/");

    const colors = await page.locator(".stage-detail h2").evaluate((heading) => {
      const reference = document.createElement("span");
      reference.style.color = "#f5f5f7";
      document.body.append(reference);

      const actual = getComputedStyle(heading).color;
      const expected = getComputedStyle(reference).color;
      reference.remove();

      return { actual, expected };
    });

    expect(colors.actual).toBe(colors.expected);
  });

  for (const [tone, canvas] of [["quiet", "rgb(250, 250, 248)"], ["bold", "rgb(41, 41, 41)"]]) {
    test("shared shell and page canvas in " + tone, async ({ page }) => {
      for (const route of coreRoutes) {
        await preparePage(page, route.path + "?tone=" + tone);
        await expect(page.locator("body")).toHaveCSS("background-color", canvas);
        for (const selector of ['header[data-slot="site-header"]', "main", 'footer[data-slot="site-footer"]']) {
          const region = page.locator(selector);
          await expect(region).toBeVisible();
          await expect(region).toHaveCSS("background-image", "none");
          expect(["rgba(0, 0, 0, 0)", canvas]).toContain(await region.evaluate(el => getComputedStyle(el).backgroundColor));
        }
      }
    });
  }

  test("portrait and project artwork use inset outlines", async ({ page }) => {
    for (const path of ["/", "/now/", "/proof/"]) {
      await preparePage(page, path);
      const artwork = page.locator(".opening img, .past img, .bio img, .work-art, .reading-visual");
      await expect(artwork.first()).toBeVisible();
      for (const image of await artwork.all()) {
        await expect(image).toHaveCSS("outline-style", "solid");
        await expect(image).toHaveCSS("outline-width", "1px");
        await expect(image).toHaveCSS("outline-offset", "-1px");
      }
    }
  });

  test("core routes preserve target size and typography floors", async ({ page }, testInfo) => {
    const minimumTarget = testInfo.project.name.includes("mobile") ? 44 : 40;

    for (const route of coreRoutes) {
      await preparePage(page, route.path);

      const audit = await page.evaluate(({ selector, minimum }) => {
        const isVisible = (element: Element) => {
          const style = getComputedStyle(element);
          const rect = element.getBoundingClientRect();
          return !element.matches(".jump:not(:focus)") && style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
        };
        const labelFor = (element: Element) =>
          (element.getAttribute("aria-label") || element.textContent || element.tagName)
            .trim()
            .replace(/\s+/g, " ")
            .slice(0, 80);
        const effectiveTargetSize = (element: Element) => {
          const rect = element.getBoundingClientRect();
          let width = rect.width;
          let height = rect.height;

          for (const pseudo of ["::before", "::after"]) {
            const style = getComputedStyle(element, pseudo);
            if (
              style.content === "none" ||
              style.content === "normal" ||
              style.display === "none" ||
              style.position !== "absolute"
            ) {
              continue;
            }

            const negativeInset = (value: string) => {
              const parsed = Number.parseFloat(value);
              return Number.isFinite(parsed) && parsed < 0 ? Math.abs(parsed) : 0;
            };
            width = Math.max(width, rect.width + negativeInset(style.left) + negativeInset(style.right));
            height = Math.max(height, rect.height + negativeInset(style.top) + negativeInset(style.bottom));
          }

          return { height, width };
        };

        const smallTargets = Array.from(document.querySelectorAll(selector))
          .filter(isVisible)
          .map((element) => {
            const rect = element.getBoundingClientRect();
            const effective = effectiveTargetSize(element);
            return {
              label: labelFor(element),
              visualWidth: Math.round(rect.width),
              visualHeight: Math.round(rect.height),
              width: Math.round(effective.width),
              height: Math.round(effective.height)
            };
          })
          .filter(({ width, height }) => width < minimum || height < minimum);

        const unbalancedHeadings = Array.from(document.querySelectorAll("h1, h2, h3"))
          .filter(isVisible)
          .filter((heading) => !heading.matches(".sr") && !heading.querySelector("br") && getComputedStyle(heading).textWrap !== "balance")
          .map(labelFor);

        return {
          fontSmoothing: getComputedStyle(document.body).getPropertyValue("-webkit-font-smoothing"),
          smallTargets,
          unbalancedHeadings
        };
      }, { selector: interactiveSelector, minimum: minimumTarget });

      expect(audit.fontSmoothing, `${route.path} font smoothing`).toBe("antialiased");
      expect(audit.smallTargets, `${route.path} targets below ${minimumTarget}px`).toEqual([]);
      expect(audit.unbalancedHeadings, `${route.path} unbalanced headings`).toEqual([]);
    }
  });

  test("interactive focus rings are visible and use the route palette", async ({ page }) => {
    for (const route of coreRoutes) {
      await preparePage(page, route.path);

      const controls = page.locator(
        ":is(#mast, main, footer) :is(a[href], button, input, select, textarea)"
      );

      for (let index = 0; index < await controls.count(); index += 1) {
        const control = controls.nth(index);
        if (!(await control.isVisible())) continue;
        if (await control.isDisabled()) continue;
        if (await control.evaluate((element) => element.getRootNode() instanceof ShadowRoot)) continue;

        await control.focus();
        // A scroll endpoint may disable this control and transfer focus to its sibling.
        // Let the scroll event and focus transfer settle before sampling the ring.
        await expect.poll(() => control.evaluate((element) => {
          if (element.matches(":disabled")) return true;
          const style = getComputedStyle(element);
          return element === document.activeElement && style.outlineStyle !== "none" &&
            Number.parseFloat(style.outlineWidth) >= 2;
        })).toBe(true);
        if (await control.isDisabled()) continue;
        const focus = await control.evaluate((element) => {
          const style = getComputedStyle(element);
          const channels = style.outlineColor.match(/[\d.]+/g)?.slice(0, 3).map(Number) ?? [];
          const neutral = channels.length === 3 && Math.max(...channels) - Math.min(...channels) <= 32;
          return {
            label: (element.getAttribute("aria-label") || element.textContent || element.tagName)
              .trim()
              .replace(/\s+/g, " ")
              .slice(0, 80),
            neutral,
            color: style.outlineColor,
            outlineStyle: style.outlineStyle,
            outlineWidth: Number.parseFloat(style.outlineWidth)
          };
        });

        expect(focus.outlineStyle, `${route.path}: ${focus.label} focus style`).not.toBe("none");
        expect(focus.outlineWidth, `${route.path}: ${focus.label} focus width`).toBeGreaterThanOrEqual(2);
        expect(focus.neutral || ["rgb(0, 95, 153)", "rgb(45, 168, 255)"].includes(focus.color), `${route.path}: ${focus.label} focus color ${focus.color}`).toBe(true);
      }
    }
  });

});
