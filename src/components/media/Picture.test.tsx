import { existsSync } from "node:fs";
import { join } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import images from "@/lib/images.json";
import { Picture, type ImageName } from "./Picture";

describe("Picture", () => {
  it("offers AVIF, then WebP, then a sized JPEG fallback", () => {
    const { container } = render(<Picture name="portrait" sizes="400px" alt="Portrait" className="ph" />);
    const sources = Array.from(container.querySelectorAll("source"));
    expect(sources.map((s) => s.type)).toEqual(["image/avif", "image/webp"]);
    expect(sources[0]?.getAttribute("srcset")).toBe(
      "/img/portrait-400.avif 400w, /img/portrait-600.avif 600w, /img/portrait-819.avif 819w",
    );
    const img = container.querySelector("img");
    expect(img?.getAttribute("src")).toBe("/img/portrait-819.jpg");
    expect(img?.getAttribute("srcset")).toContain("/img/portrait-400.jpg 400w");
    expect([img?.getAttribute("width"), img?.getAttribute("height")]).toEqual(["819", "1024"]);
    expect(img?.getAttribute("loading")).toBe("lazy");
    expect(container.querySelector("picture")?.className).toBe("ph");
  });

  it("has every encoded file on disk", () => {
    const missing = (Object.keys(images) as ImageName[]).flatMap((name) =>
      images[name].widths.flatMap((w) =>
        ["avif", "webp", "jpg"]
          .map((ext) => `public/img/${name}-${w}.${ext}`)
          .filter((file) => !existsSync(join(process.cwd(), file))),
      ),
    );
    expect(missing).toEqual([]);
  });
});
