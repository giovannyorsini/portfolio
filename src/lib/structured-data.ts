import { HTML_LANG, pathOf, type Lang } from "@/i18n/locales";
import { t } from "@/i18n/messages";
import { NAME, NEBULA_URL, SKILLS, SOCIALS } from "./profile";
import { SITE_URL } from "./site";

const abs = (path: string) => new URL(path, SITE_URL).toString();

export function structuredData(lang: Lang) {
  const site = abs("/");
  const page = abs(pathOf(lang));
  const person = `${site}#person`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${page}#page`,
        url: page,
        name: t("meta.title", lang),
        description: t("meta.desc", lang),
        inLanguage: HTML_LANG[lang],
        isPartOf: { "@id": `${site}#website` },
        mainEntity: { "@id": person },
      },
      {
        "@type": "Person",
        "@id": person,
        name: NAME,
        url: site,
        image: abs("/img/portrait-819.jpg"),
        jobTitle: t("x4.card.role", lang),
        description: t("x4.lede", lang),
        address: { "@type": "PostalAddress", addressCountry: "BR" },
        knowsLanguage: ["pt-BR", "en"],
        knowsAbout: SKILLS,
        sameAs: SOCIALS.map((s) => s.href),
      },
      {
        "@type": "WebSite",
        "@id": `${site}#website`,
        url: site,
        name: NAME,
        inLanguage: ["en", "pt-BR"],
        publisher: { "@id": person },
      },
      {
        "@type": "CreativeWork",
        "@id": `${NEBULA_URL}#project`,
        name: t("work.title", lang),
        url: NEBULA_URL,
        description: t("work.desc", lang),
        inLanguage: ["en", "pt-BR"],
        creator: { "@id": person },
      },
    ],
  };
}

// Escape "<" so the payload can't close the inline script tag.
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
