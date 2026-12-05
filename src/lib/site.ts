function siteUrl(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return new URL(explicit);
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return new URL(`https://${vercel}`);
  return new URL("http://localhost:3000");
}

export const SITE_URL = siteUrl();

export const THEME_COLOR = { dark: "#101315", light: "#E4E7E5" } as const;

export const LANGUAGE_ALTERNATES = { en: "/", "pt-BR": "/pt-br", "x-default": "/" } as const;
