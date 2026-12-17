"use client";

import type { ComponentPropsWithRef, ElementType } from "react";
import { useInitialLang } from "./LangProvider";
import { message, type I18nKey } from "./messages";
import { renderHTML } from "./render";

export type Fx = "scramble" | "fade";

type Props<E extends ElementType> = { k: I18nKey; as?: E; fx?: Fx } & Omit<
  ComponentPropsWithRef<E>,
  "children" | "dangerouslySetInnerHTML"
>;

// Rendered once; later language swaps rewrite the DOM directly.
export function T<E extends ElementType = "span">({ k, as, fx, ...rest }: Props<E>) {
  const initialLang = useInitialLang();
  const Tag: ElementType = as ?? "span";
  return (
    <Tag
      {...rest}
      data-i18n={k}
      data-fx={fx}
      dangerouslySetInnerHTML={{ __html: renderHTML(message(k, initialLang)) }}
    />
  );
}
