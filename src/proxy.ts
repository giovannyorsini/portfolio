import { NextResponse, type NextRequest } from "next/server";
import { LANG_COOKIE, negotiateLang, savedLang } from "@/i18n/negotiate";

const VARY = "Accept-Language, Cookie";

export function proxy(req: NextRequest) {
  const url = req.nextUrl.clone();

  if (url.pathname === "/en" || url.pathname.startsWith("/en/")) {
    url.pathname = url.pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  const lang =
    savedLang(req.cookies.get(LANG_COOKIE)?.value) ?? negotiateLang(req.headers.get("accept-language"));
  const res =
    lang === "pt"
      ? NextResponse.redirect(new URL(`/pt-br${url.search}`, url), 307)
      : NextResponse.rewrite(new URL(`/en${url.search}`, url));
  res.headers.set("Vary", VARY);
  return res;
}

export const config = { matcher: ["/", "/en", "/en/:path*"] };
