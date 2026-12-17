import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Only the production deployment is crawlable.
export default function robots(): MetadataRoute.Robots {
  const production = process.env.VERCEL_ENV === "production" || process.env.SEO_INDEXABLE === "1";
  return {
    rules: production ? { userAgent: "*", allow: "/" } : { userAgent: "*", disallow: "/" },
    sitemap: new URL("/sitemap.xml", SITE_URL).toString(),
  };
}
