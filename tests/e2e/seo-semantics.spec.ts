import { expect, test, type Page } from "@playwright/test";

// The server-rendered HTML is what crawlers read, so every check runs without JavaScript.
test.use({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });

const PAGES = [
  { path: "/", lang: "en", other: "/pt-br" },
  { path: "/pt-br", lang: "pt-BR", other: "/" },
] as const;

const absolute = (href: string | null) => /^https?:\/\//.test(href ?? "");

async function outline(page: Page) {
  return page
    .locator("h1, h2, h3, h4, h5, h6")
    .evaluateAll((els) =>
      els
        .filter((el) => !el.closest("[hidden]"))
        .map((el) => ({ level: Number(el.tagName[1]), text: (el.textContent ?? "").trim() })),
    );
}

for (const { path, lang, other } of PAGES) {
  test.describe(path, () => {
    test("document basics: language, title, description, indexable", async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.locator('meta[name="viewport"]')).toHaveCount(1);
      const title = await page.title();
      expect(title.length, title).toBeLessThanOrEqual(60);
      const desc = (await page.locator('meta[name="description"]').getAttribute("content")) ?? "";
      expect(desc.length, desc).toBeGreaterThanOrEqual(120);
      expect(desc.length, desc).toBeLessThanOrEqual(160);
      const robots = await page
        .locator('meta[name="robots"]')
        .evaluateAll((els) => els.map((el) => el.getAttribute("content") ?? ""));
      expect(robots.join(" ")).not.toMatch(/noindex/);
    });

    test("canonical and hreflang links are absolute and point both ways", async ({ page }) => {
      await page.goto(path);
      const href = (sel: string) => page.locator(sel).getAttribute("href");
      const canonical = await href('link[rel="canonical"]');
      expect(absolute(canonical)).toBe(true);
      expect(new URL(canonical ?? "").pathname).toBe(path);
      for (const [hreflang, target] of [
        ["en", "/"],
        ["pt-BR", "/pt-br"],
        ["x-default", "/"],
      ]) {
        const alt = await href(`link[rel="alternate"][hreflang="${hreflang}"]`);
        expect(absolute(alt), hreflang).toBe(true);
        expect(new URL(alt ?? "").pathname).toBe(target);
      }
      expect(other).toBeTruthy();
    });

    test("one h1, every section titled, no skipped heading levels", async ({ page }) => {
      await page.goto(path);
      const heads = await outline(page);
      expect(heads.filter((h) => h.level === 1)).toHaveLength(1);
      expect(heads[0]?.level).toBe(1);
      for (const [i, h] of heads.entries()) {
        expect(h.text.length, `empty h${h.level}`).toBeGreaterThan(0);
        if (i > 0)
          expect(h.level, `${h.text} after ${heads[i - 1]?.text}`).toBeLessThanOrEqual(
            (heads[i - 1]?.level ?? 1) + 1,
          );
      }
      const unlabelled = await page
        .locator("main section")
        .evaluateAll((els) =>
          els
            .filter(
              (s) => !document.getElementById(s.getAttribute("aria-labelledby") ?? "")?.matches("h1, h2"),
            )
            .map((s) => s.className),
        );
      expect(unlabelled).toEqual([]);
    });

    test("landmarks: one banner, labelled nav, main and contentinfo", async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole("banner")).toHaveCount(1);
      await expect(page.getByRole("main")).toHaveCount(1);
      await expect(page.getByRole("contentinfo")).toHaveCount(1);
      const navs = page.getByRole("navigation");
      await expect(navs).toHaveCount(1);
      await expect(navs.first()).toHaveAttribute("aria-label", /.+/);
      await expect(page.locator("#work article")).toHaveCount(1);
      await expect(page.locator("#beyond article")).toHaveCount(4);
      await expect(page.locator(".ledger-list > li")).toHaveCount(4);
      const headless = await page
        .locator("article")
        .evaluateAll((els) => els.filter((a) => !a.querySelector("h1, h2, h3, h4")).map((a) => a.className));
      expect(headless).toEqual([]);
    });

    test("images: sized, described in the page language, lazy below the fold", async ({ page }) => {
      await page.goto(path);
      const imgs = await page.locator("img").evaluateAll((els) =>
        els.map((el) => {
          const img = el as HTMLImageElement;
          const decorative = !!img.closest('[aria-hidden="true"]') || img.alt === "";
          return {
            src: img.getAttribute("src"),
            alt: img.getAttribute("alt"),
            w: img.getAttribute("width"),
            h: img.getAttribute("height"),
            loading: img.getAttribute("loading"),
            top: img.getBoundingClientRect().top,
            decorative,
          };
        }),
      );
      for (const img of imgs) {
        expect(img.alt, `${img.src} has no alt attribute`).not.toBeNull();
        expect(img.w && img.h, `${img.src} has no size`).toBeTruthy();
        if (img.top > 900) expect(img.loading, `${img.src} below the fold`).toBe("lazy");
        else expect(img.loading, `${img.src} above the fold`).not.toBe("lazy");
      }
      const described = imgs.filter((i) => !i.decorative).map((i) => i.alt);
      expect(described.length).toBeGreaterThanOrEqual(5);
      if (lang === "pt-BR") expect(described.join(" ")).toMatch(/Retrato|site da Nébula|skate/);
    });

    test("links: meaningful text, safe new tabs, anchors that exist, real mailto", async ({ page }) => {
      await page.goto(path);
      const links = await page.locator("a[href]").evaluateAll((els) =>
        els.map((el) => {
          const a = el as HTMLAnchorElement;
          return {
            href: a.getAttribute("href") ?? "",
            text: (a.textContent ?? "").trim() || a.getAttribute("aria-label") || "",
            target: a.target,
            rel: a.rel,
          };
        }),
      );
      for (const l of links) {
        expect(l.text.length, `${l.href} has no accessible text`).toBeGreaterThan(1);
        expect(l.text, l.href).not.toMatch(/^(click here|here|read more|clique aqui|aqui|saiba mais)$/i);
        if (l.target === "_blank") expect(l.rel, l.href).toMatch(/noopener/);
        if (l.href.startsWith("#")) {
          const id = l.href.slice(1);
          expect(await page.locator(`[id="${id}"]`).count(), l.href).toBe(1);
        }
      }
      expect(links.some((l) => l.href === "mailto:contact@giovannyorsini.dev")).toBe(true);
    });

    test("words in the other language are marked as such", async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('.lang-btn[lang="en"]')).toHaveCount(1);
      await expect(page.locator('.lang-btn[lang="pt-BR"]')).toHaveCount(1);
      if (lang === "en") await expect(page.locator('.edu [lang="pt-BR"]')).toHaveText("Tecnólogo");
    });

    test("structured data describes the profile page and its person", async ({ page }) => {
      await page.goto(path);
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(blocks).toHaveLength(1);
      const data = JSON.parse(blocks[0] ?? "{}") as {
        "@context": string;
        "@graph": Record<string, unknown>[];
      };
      expect(data["@context"]).toBe("https://schema.org");
      const byType = (t: string) => data["@graph"].find((n) => n["@type"] === t);
      const person = byType("Person");
      const profile = byType("ProfilePage");
      expect(person?.name).toBe("Giovanny Orsini");
      expect(person?.sameAs).toEqual([
        "https://www.linkedin.com/in/giovanny-orsini",
        "https://github.com/giovannyorsini",
      ]);
      expect(absolute(String(person?.image))).toBe(true);
      expect(profile?.inLanguage).toBe(lang);
      expect(absolute(String(profile?.url))).toBe(true);
      expect(byType("WebSite")).toBeTruthy();
      expect(byType("CreativeWork")?.url).toBe("https://autoestetica-ui.netlify.app");
    });

    test("social previews carry everything a link card needs", async ({ page }) => {
      await page.goto(path);
      const meta = (p: string) =>
        page.locator(`meta[property="${p}"], meta[name="${p}"]`).first().getAttribute("content");
      for (const p of [
        "og:title",
        "og:description",
        "og:url",
        "og:image",
        "og:image:alt",
        "og:locale",
        "og:locale:alternate",
        "twitter:card",
      ]) {
        expect(await meta(p), p).toBeTruthy();
      }
      expect(absolute(await meta("og:url"))).toBe(true);
      expect(absolute(await meta("og:image"))).toBe(true);
    });

    test("the HTML carries the content once, with no duplicated screen-reader copies", async ({ page }) => {
      await page.goto(path);
      await expect(page.locator(".sx, [data-i18n] > .sr-only")).toHaveCount(0);
      const text = await page.locator("main").innerText();
      expect(text.length).toBeGreaterThan(3000);
    });
  });
}

test("sitemap and robots point crawlers at both locales", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap.match(/<loc>/g)).toHaveLength(2);
  expect(sitemap).toContain('hreflang="pt-BR"');
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/Sitemap: https?:\/\/\S+\/sitemap\.xml/);
});
