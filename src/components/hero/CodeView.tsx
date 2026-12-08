"use client";

import { memo } from "react";
import { useInitialLang } from "@/i18n/LangProvider";
import { t } from "@/i18n/messages";
import { CODE, quote } from "./code";

export const CodeView = memo(function CodeView() {
  const lang = useInitialLang();
  return (
    <pre tabIndex={0}>
      <code>
        {CODE.map((line, li) => {
          const last = line.findLastIndex((token) => !("ws" in token));
          return (
            <span key={li} className="cl" data-l={li}>
              <span className="cl-n" aria-hidden="true">
                {li + 1}
              </span>
              <span className="cl-x">
                {line.map((token, ti) => {
                  if ("ws" in token)
                    return (
                      <span key={ti} className="tk ws">
                        {token.ws}
                      </span>
                    );
                  const isMsg = "key" in token;
                  return (
                    <span
                      key={ti}
                      className={`tk t-${token.cls}`}
                      data-k={isMsg ? token.key : undefined}
                      data-eol={ti === last ? "1" : undefined}
                    >
                      {isMsg ? quote(t(token.key, lang)) : token.text}
                    </span>
                  );
                })}
              </span>
            </span>
          );
        })}
      </code>
    </pre>
  );
});
