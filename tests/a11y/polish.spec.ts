import type { Page } from "../helpers/test";
import { expect, test } from "../helpers/test";
import AxeBuilder from "@axe-core/playwright";
import { coreRoutes, preparePage } from "../helpers/visual";

const interactiveSelector =
  "a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)";

/** Resolves editorial palette values to the browser's computed color format. */
async function editorialPalette(page: Page) {
  return page.evaluate(() => {
    const reference = document.createElement("span");
    reference.style.setProperty("transition", "none", "important");
    document.body.append(reference);
    /** Resolves a CSS color using the temporary reference element. */
    const color = (value: string) => {
      reference.style.setProperty("color", value, "important");
      return getComputedStyle(reference).color;
    };
    const palette = {
      canvas: color("oklch(0.26777 0.00629 258.359)"),
      surface: color("oklch(0.30779 0.00833 255.562)"),
      muted: color("oklch(0.76794 0.01448 258.352)"),
      title: color("oklch(0.93088 0.00832 91.486)"),
      blue: color("oklch(0.81015 0.04164 254.072)")
    };
    reference.remove();
    return palette;
  });
}

test.describe("UI polish contracts", () => {
  test("project headings fit viewport and attribution card gutters", async ({ page }) => {
    for (const width of [320, 393, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const slug of ["skillsbar", "skills-sdk", "cli-proof-series", "brainwav-io"]) {
        await preparePage(page, `/work/${slug}/`);
        await page.evaluate(() => document.fonts.ready);
        const failures = await page.locator("h1, .case-role-boundary h2").evaluateAll((headings) => headings.flatMap((heading) => {
          const card = heading.closest(".case-role-boundary")?.getBoundingClientRect();
          const left = card ? card.left + 16 : 16;
          const right = card ? card.right - 16 : innerWidth - 16;
          const range = document.createRange();
          range.selectNodeContents(heading);
          return [...range.getClientRects()].filter((r) => r.width && (r.left < left || r.right > right)).map(() => heading.textContent);
        }));
        expect(failures, `${slug} at ${width}px`).toEqual([]);
      }
    }
  });

  test("project outline illustrations fit their cards", async ({ page }) => {
    for (const width of [320, 393, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const slug of ["cli-proof-series", "brainwav-io"]) {
        await preparePage(page, `/work/${slug}/`);
        await page.evaluate(() => document.fonts.ready);
        const art = await page.locator(".case-hero-art .case-outline").evaluate((image: HTMLImageElement) => {
          const box = image.getBoundingClientRect();
          const card = image.parentElement!.getBoundingClientRect();
          return { loaded: image.complete && image.naturalWidth > 0, fits: box.left >= card.left - 1 && box.right <= card.right + 1 && box.bottom <= card.bottom + 1 };
        });
        expect(art, `${slug} at ${width}px`).toEqual({ loaded: true, fits: true });
      }
    }
  });

  test("Contact email is reachable in the first viewport", async ({ page }) => {
    for (const width of [320, 393, 768, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await preparePage(page, "/contact/");
      const email = page.locator('.contact-page a[href^="mailto:"]');
      await expect(email).toHaveCount(1);
      await expect(email).toBeVisible();
      const bounds = await email.boundingBox();
      expect(bounds!.height).toBeGreaterThanOrEqual(44);
      expect(bounds!.y).toBeGreaterThanOrEqual(0);
      expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(800);
      expect(bounds!.x).toBeGreaterThanOrEqual(16);
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width - 16);
      for (let step = 0; step < 30; step++) {
        await page.keyboard.press("Tab");
        if (await email.evaluate((element) => element === document.activeElement)) break;
      }
      await expect(email).toBeFocused();
      expect(await email.evaluate((element) => element.matches(":focus-visible"))).toBe(true);
    }
  });

  test("home page text has readable contrast", async ({ page }) => {
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await preparePage(page, "/");
      const results = await new AxeBuilder({ page })
        .include(".home-page")
        .withRules(["color-contrast"])
        .analyze();
      expect(results.violations, `Home page contrast at ${width}px`).toEqual([]);
    }
  });


  test("home projects share one picture column and keep their words apart from it", async ({ page }) => {
    for (const width of [320, 360, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await preparePage(page, "/");
      const rows = await page.locator(".home-project").evaluateAll((elements) => elements.map((row) => {
        const words = row.querySelector(".home-project__words")!.getBoundingClientRect();
        const picture = row.lastElementChild!.getBoundingClientRect();
        return { left: Math.round(picture.left), apart: picture.left >= words.right || picture.top >= words.bottom, fits: picture.right <= innerWidth };
      }));
      expect(new Set(rows.map(({ left }) => left)).size).toBe(1);
      expect(rows.every(({ apart, fits }) => apart && fits)).toBe(true);
    }
  });

  test("footer targets do not overlap at mobile, intermediate, or desktop widths", async ({ page }) => {
    for (const width of [320, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await preparePage(page, "/contact/");
      const overlaps = await page.locator("footer a").evaluateAll((links) => {
        const rectangles = links.map((link) => ({ label: link.getAttribute("aria-label") || link.textContent, rect: link.getBoundingClientRect() }));
        return rectangles.flatMap((left, index) => rectangles.slice(index + 1).filter((right) =>
          Math.min(left.rect.right, right.rect.right) > Math.max(left.rect.left, right.rect.left) &&
          Math.min(left.rect.bottom, right.rect.bottom) > Math.max(left.rect.top, right.rect.top)
        ).map((right) => [left.label, right.label]));
      });
      expect(overlaps, `footer targets at ${width}px`).toEqual([]);
      const navigation = await page.locator(".footer-links").evaluate((nav) => {
        const links = [...nav.querySelectorAll("a")];
        const contentHeight = links.reduce((height, link) => height + link.getBoundingClientRect().height, 0);
        const gap = Number.parseFloat(getComputedStyle(nav).rowGap);
        return { height: nav.getBoundingClientRect().height, upperBound: contentHeight + gap * (links.length - 1) };
      });
      expect(navigation.height, `footer navigation must not stretch at ${width}px`).toBeLessThanOrEqual(navigation.upperBound);
    }
  });

  test("keyboard focus exposes tags on an inactive carousel card", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await preparePage(page, "/work/cli-proof-series/");
    const card = page.locator('[data-work-row] .work-mini-card[data-active="false"]').nth(1);
    await page.keyboard.press("Tab");
    await card.evaluate((element: HTMLElement) => element.focus({ preventScroll: true }));
    await expect(card).toBeFocused();
    await expect(card).toHaveAttribute("data-active", "false");
    await expect(card.locator(".tag-row")).toBeVisible();
  });

  test("carousel boundary state disables unavailable controls and preserves keyboard movement", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await preparePage(page, "/work/cli-proof-series/");
    const previous = page.locator("[data-work-prev]");
    const next = page.locator("[data-work-next]");
    const row = page.locator("[data-work-row]");
    await expect(previous).toBeEnabled();
    await expect(next).toBeEnabled();
    await expect(row.locator('[data-active="true"] h3')).toHaveText("CLI Tools");
    await previous.focus();
    expect(await row.evaluate((element) => element.scrollLeft)).toBeGreaterThan(4);
    for (let index = 0; index < 12 && await row.evaluate((element) => element.scrollLeft) > 4; index += 1) {
      const before = await row.evaluate((element) => element.scrollLeft);
      await page.keyboard.press("Enter");
      await expect.poll(() => row.evaluate((element) => element.scrollLeft)).toBeLessThan(before);
    }
    await expect(previous).toHaveAttribute("aria-disabled", "true");
    await expect(previous).toBeDisabled();
    await previous.evaluate((element: HTMLButtonElement) => element.click());
    expect(await row.evaluate((element) => element.scrollLeft)).toBe(0);
    await next.focus();
    for (let index = 0; index < 12 && await next.getAttribute("aria-disabled") !== "true"; index += 1) {
      const before = await row.evaluate((element) => element.scrollLeft);
      await page.keyboard.press("Enter");
      await expect.poll(() => row.evaluate((element) => element.scrollLeft)).toBeGreaterThan(before);
      await expect.poll(async () => {
        const atEnd = await row.evaluate((element) => element.scrollLeft >= element.scrollWidth - element.clientWidth - 4);
        return await next.getAttribute("aria-disabled") === String(atEnd);
      }).toBe(true);
    }
    await expect(next).toHaveAttribute("aria-disabled", "true");
    await expect(next).toBeDisabled();
    await expect.poll(() => row.evaluate(async (element) => {
      const positions: number[] = [];
      for (let frame = 0; frame < 5; frame += 1) {
        positions.push(element.scrollLeft);
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      }
      return positions.every((position) => position === positions[0]);
    })).toBe(true);
    const end = await row.evaluate((element) => element.scrollLeft);
    await next.evaluate((element: HTMLButtonElement) => element.click());
    expect(await row.evaluate((element) => element.scrollLeft)).toBe(end);
    await expect(previous).toBeEnabled();
    await expect(previous).toBeFocused();
    await previous.focus();
    await page.keyboard.press("Enter");
    await expect.poll(() => row.evaluate((element) => element.scrollLeft)).toBeLessThan(end);
  });

  test("homepage reading links retain 44px targets across breakpoints", async ({ page }) => {
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await preparePage(page, "/");
      const links = page.getByRole("link", { name: /^Read the .+ case study$/ });
      await expect(links).toHaveCount(2);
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

    await expect(page.locator("#main-content")).toBeFocused();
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

  test("shared shell keeps portfolio and technical surface themes", async ({ page }) => {
    await preparePage(page, "/contact/");

    const portfolioShell = await page.evaluate(() => ({
      homeIcon: getComputedStyle(document.querySelector('.site-header .icon-box')!).color,
      footerBackgroundImage: getComputedStyle(document.querySelector(".site-footer")!).backgroundImage,
      footerBackground: getComputedStyle(document.querySelector(".site-footer")!).backgroundColor,
      profileBackground: getComputedStyle(document.querySelector(".site-footer .footer-profile-card")!).backgroundColor,
      socialBackground: getComputedStyle(document.querySelector(".site-footer .footer-social-links a")!).backgroundColor
    }));

    const palette = await editorialPalette(page);
    expect(portfolioShell.homeIcon).toBe(palette.blue);
    expect(portfolioShell.footerBackgroundImage).toBe("none");
    expect(portfolioShell.footerBackground).toBe(palette.canvas);
    expect(portfolioShell.profileBackground).toBe(palette.surface);
    expect(portfolioShell.socialBackground).toBe(palette.surface);

    await preparePage(page, "/demos/skillsbar/");

    const technicalShell = await page.evaluate(() => ({
      footerBackground: getComputedStyle(document.querySelector(".site-footer")!).backgroundColor,
      profileBackground: getComputedStyle(document.querySelector(".site-footer .footer-profile-card")!).backgroundColor,
      socialBackground: getComputedStyle(document.querySelector(".site-footer .footer-social-links a")!).backgroundColor
    }));

    expect(technicalShell.footerBackground).toBe(palette.canvas);
    expect(technicalShell.profileBackground).toBe(palette.surface);
    expect(technicalShell.socialBackground).toBe(palette.surface);

    await expect(page.locator(".site-header")).toBeVisible();
    await expect(page.locator(".demo-nav")).toBeVisible();
  });

  test("Contact keeps the charcoal shell and page canvas", async ({ page }) => {
    await page.setViewportSize({ width: 645, height: 964 });
    await preparePage(page, "/contact/");

    const shell = await page.evaluate(() => {
      const viewportProbe = document.createElement("div");
      viewportProbe.style.cssText = "position: fixed; inset: 0; visibility: hidden; pointer-events: none;";
      document.body.append(viewportProbe);
      // Measure the fixed viewport independently of the root element's width.
      const viewportWidth = viewportProbe.getBoundingClientRect().width;
      viewportProbe.remove();

      const main = document.querySelector("main")!;
      const mainStyle = getComputedStyle(main);
      return {
        viewportWidth,
        mainWidth: main.getBoundingClientRect().width,
        headerBackground: getComputedStyle(document.querySelector(".site-header")!).backgroundImage,
        mainBackground: mainStyle.backgroundImage,
        mainBackgroundColor: mainStyle.backgroundColor
      };
    });

    expect(shell.mainWidth).toBe(shell.viewportWidth);
    expect(shell.headerBackground).toBe("none");
    expect(shell.mainBackground).toBe("none");
    expect(shell.mainBackgroundColor).toBe((await editorialPalette(page)).canvas);
  });

  test("portfolio routes share charcoal navigation and footer surfaces", async ({ page }) => {
    const routes = [
      "/contact/",
      "/work/cli-proof-series/",
      "/work/brainwav-io/"
    ];
    let reference:
      | {
          nav: string;
          navInner: string;
          navLayerPointerEvents: string;
          navLayerZIndex: string;
          navLayerTransformOrigin: string;
          navContentZIndex: string;
          footer: string;
          footerProfile: string;
          footerSocial: string;
        }
      | undefined;

    for (const route of routes) {
      await preparePage(page, route);
      const surfaces = await page.evaluate(() => ({
        header: getComputedStyle(document.querySelector(".site-header")!).backgroundImage,
        nav: getComputedStyle(document.querySelector(".site-header .nav-bg")!).backgroundColor,
        navInner: getComputedStyle(document.querySelector(".site-header .nav-inner")!).backgroundColor,
        navLayerPointerEvents: getComputedStyle(document.querySelector(".site-header .nav-bg")!).pointerEvents,
        navLayerZIndex: getComputedStyle(document.querySelector(".site-header .nav-bg")!).zIndex,
        navLayerTransformOrigin: getComputedStyle(document.querySelector(".site-header .nav-bg")!).transformOrigin,
        navContentZIndex: getComputedStyle(document.querySelector(".site-header .nav-flip > a")!).zIndex,
        footer: getComputedStyle(document.querySelector(".site-footer")!).backgroundImage,
        footerProfile: getComputedStyle(document.querySelector(".site-footer .footer-profile-card")!).backgroundColor,
        footerSocial: getComputedStyle(document.querySelector(".site-footer .footer-social-links a")!).backgroundColor
      }));

      const sharedSurfaces = {
        nav: surfaces.nav,
        navInner: surfaces.navInner,
        navLayerPointerEvents: surfaces.navLayerPointerEvents,
        navLayerZIndex: surfaces.navLayerZIndex,
        navLayerTransformOrigin: surfaces.navLayerTransformOrigin,
        navContentZIndex: surfaces.navContentZIndex,
        footer: surfaces.footer,
        footerProfile: surfaces.footerProfile,
        footerSocial: surfaces.footerSocial
      };
      reference ??= sharedSurfaces;
      expect(sharedSurfaces, `${route}: shared navigation and footer surface`).toEqual(reference);
      expect(surfaces.navLayerTransformOrigin, `${route}: nav highlight transform origin`).toBe("0px 0px");
      expect(surfaces.header, `${route}: header surface`).toBe("none");
    }
  });

  test("portfolio route canvases stay neutral beneath the shared shell", async ({ page }) => {
    const routes = [
      "/contact/",
      "/work/cli-proof-series/",
      "/work/brainwav-io/"
    ];

    for (const route of routes) {
      await preparePage(page, route);
      const canvas = await page.evaluate(() => {
        const body = getComputedStyle(document.body);
        const main = getComputedStyle(document.querySelector("main")!);
        const transparent = "rgba(0, 0, 0, 0)";
        return {
          bodyBackgroundImage: body.backgroundImage,
          bodyBackgroundColor: body.backgroundColor,
          mainBackgroundImage: main.backgroundImage,
          mainBackgroundColor: main.backgroundColor,
          effectiveMainBackgroundColor: main.backgroundColor === transparent ? body.backgroundColor : main.backgroundColor
        };
      });

      expect(canvas.bodyBackgroundImage, `${route}: body canvas gradient`).toBe(
        "none"
      );
      expect(canvas.mainBackgroundImage, `${route}: main canvas gradient`).toBe("none");
      expect(canvas.bodyBackgroundColor, `${route}: body canvas color`).toBe((await editorialPalette(page)).canvas);
      expect(canvas.effectiveMainBackgroundColor, `${route}: effective main canvas color`).toBe((await editorialPalette(page)).canvas);
    }
  });

  test("legacy contact route offers email and the canonical biography", async ({ page }) => {
    await page.setViewportSize({ width: 1151, height: 964 });
    await preparePage(page, "/contact/");

    await expect(page.locator(".contact-photo")).toHaveCount(0);
    await expect(page.locator('.contact-page a[href="/now/"]')).toHaveText("About page");
    await expect(page.locator('.contact-page a[href^="mailto:"]')).toHaveAttribute("href", "mailto:jscraik@brainwav.io");
  });

  test("portfolio images carry the surface outline treatment", async ({ page }) => {
    const imageRoutes = [
      ...coreRoutes,
      { name: "work-brainwav-io", path: "/work/brainwav-io/" }
    ];

    for (const route of imageRoutes) {
      await preparePage(page, route.path);

      if (["/work/cli-proof-series/", "/work/brainwav-io/"].includes(route.path)) {
        await expect(page.locator(".case-hero-art")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
        await expect(page.locator(".case-outline")).toHaveCSS("border-radius", "16px");
      }

      const imageStyles = await page.locator("img:not([data-cutout])").evaluateAll((images) => {
        const expectedColor = document.body.classList.contains("skillsbar-demo")
          ? "rgba(255, 255, 255, 0.1)"
          : "rgba(0, 0, 0, 0.1)";

        return images.map((image) => {
          const style = getComputedStyle(image);
          return {
            outlineColor: style.outlineColor,
            outlineOffset: style.outlineOffset,
            outlineStyle: style.outlineStyle,
            outlineWidth: style.outlineWidth,
            expectedColor
          };
        });
      });

      expect(imageStyles, `${route.path}: image surface outlines`).not.toEqual([]);
      for (const style of imageStyles) {
        expect(style.outlineStyle, `${route.path}: image outline style`).toBe("solid");
        expect(style.outlineWidth, `${route.path}: image outline width`).toBe("1px");
        expect(style.outlineOffset, `${route.path}: image outline offset`).toBe("-1px");
        expect(style.outlineColor, `${route.path}: image outline color`).toBe(style.expectedColor);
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
          return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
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
          .filter((heading) => getComputedStyle(heading).textWrap !== "balance")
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
      const palette = await editorialPalette(page);
      const controls = page.locator(
        ":is(.site-header, .block-header, .demo-nav, main, .site-footer, .block-footer) :is(a[href], button, input, select, textarea)"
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
        expect(focus.neutral || focus.color === palette.blue, `${route.path}: ${focus.label} focus color`).toBe(true);
      }
    }
  });

});
