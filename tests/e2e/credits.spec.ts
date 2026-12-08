import { expect, test } from "@playwright/test";

const LICENCES = [
  ["CC0 1.0", "https://creativecommons.org/publicdomain/zero/1.0/"],
  ["CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"],
  ["CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0/"],
] as const;

for (const [path, intro] of [
  ["/", "Photos from Wikimedia Commons, resized for the web:"],
  ["/pt-br", "Fotos do Wikimedia Commons, redimensionadas para a web:"],
] as const) {
  test(`${path} credits each photo with its source, author and licence`, async ({ page }) => {
    await page.goto(`${path}?intro=off`);
    const credits = page.locator(".credits");
    await expect(credits).toContainText(intro);
    for (const author of ["Cynroya", "Elmschrat", "Michael J. Bennett"])
      await expect(credits).toContainText(author);
    const licences = credits.locator('a[rel="license"]');
    await expect(licences).toHaveCount(3);
    for (const [i, [name, url]] of LICENCES.entries()) {
      await expect(licences.nth(i)).toHaveText(name);
      await expect(licences.nth(i)).toHaveAttribute("href", url);
    }
    await expect(credits.locator('a[href^="https://commons.wikimedia.org/wiki/File:"]')).toHaveCount(3);
  });
}
