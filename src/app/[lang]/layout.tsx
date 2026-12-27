import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { Providers } from "@/components/shell/Providers";
import { HTML_LANG, ROUTE_LOCALES, isRouteLocale, langOf, pathOf } from "@/i18n/locales";
import { t } from "@/i18n/messages";
import { analyticsEnabled } from "@/lib/analytics";
import { LANGUAGE_ALTERNATES, SITE_URL, THEME_COLOR } from "@/lib/site";
import { BOOT_SCRIPT } from "@/theme/boot";
import "@/styles";

export const dynamicParams = false;

export function generateStaticParams() {
  return ROUTE_LOCALES.map((lang) => ({ lang }));
}

type Params = { params: Promise<{ lang: string }> };

async function resolveLang({ params }: Params) {
  const { lang } = await params;
  if (!isRouteLocale(lang)) notFound();
  return langOf(lang);
}

export async function generateMetadata(props: Params): Promise<Metadata> {
  const lang = await resolveLang(props);
  return {
    metadataBase: SITE_URL,
    title: t("meta.title", lang),
    description: t("meta.desc", lang),
    alternates: { canonical: pathOf(lang), languages: LANGUAGE_ALTERNATES },
    openGraph: {
      type: "website",
      url: pathOf(lang),
      title: t("meta.title", lang),
      description: t("meta.desc", lang),
      locale: lang === "pt" ? "pt_BR" : "en_US",
      alternateLocale: lang === "pt" ? "en_US" : "pt_BR",
      siteName: "Giovanny Orsini",
      images: [{ url: `/og/og-${lang}.png`, width: 1200, height: 630, alt: t("meta.title", lang) }],
    },
    twitter: {
      card: "summary_large_image",
      title: t("meta.title", lang),
      description: t("meta.desc", lang),
      images: [`/og/og-${lang}.png`],
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark light",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: THEME_COLOR.dark },
    { media: "(prefers-color-scheme: light)", color: THEME_COLOR.light },
  ],
};

export default async function LangLayout({ children, ...props }: Params & { children: ReactNode }) {
  const lang = await resolveLang(props);
  return (
    <html
      lang={HTML_LANG[lang]}
      className="no-js"
      data-variant="X04"
      data-swap="scramble"
      data-vt-theme=""
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body>
        <Providers lang={lang}>{children}</Providers>
        {analyticsEnabled() && <Analytics />}
      </body>
    </html>
  );
}
