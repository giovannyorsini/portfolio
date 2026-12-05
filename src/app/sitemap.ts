import type { MetadataRoute } from "next";
import { LANGUAGE_ALTERNATES, SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const abs = (path: string) => new URL(path, SITE_URL).toString();
  const languages = Object.fromEntries(Object.entries(LANGUAGE_ALTERNATES).map(([k, v]) => [k, abs(v)]));
  return ["/", "/pt-br"].map((path) => ({
    url: abs(path),
    changeFrequency: "monthly",
    priority: 1,
    alternates: { languages },
  }));
}
