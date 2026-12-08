"use client";

import type { ComponentPropsWithoutRef, ElementType } from "react";
import { useLang } from "./LangProvider";
import { message, type I18nKey } from "./messages";
import { renderHTML } from "./render";

export type Fx = "scramble" | "fade";

type Props<E extends ElementType> = { k: I18nKey; as?: E; fx?: Fx } & Omit<
  ComponentPropsWithoutRef<E>,
  "children" | "dangerouslySetInnerHTML"
>;

export function T<E extends ElementType = "span">({ k, as, fx, ...rest }: Props<E>) {
  const { initialLang } = useLang();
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
