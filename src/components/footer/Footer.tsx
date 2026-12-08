import { Fragment } from "react";
import { T } from "@/i18n/T";
import { PHOTO_CREDITS } from "@/lib/credits";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <T as="p" k="footer.line" fx="scramble" className="footer-line" />
        <div className="footer-meta">
          <T as="p" k="footer.copy" />
          <p className="credits">
            <T k="footer.photos" />{" "}
            {PHOTO_CREDITS.map(({ title, page, author, licence, licenceUrl }, i) => (
              <Fragment key={page}>
                <a href={page} lang="en">
                  {title}
                </a>
                , {author} (
                <a href={licenceUrl} rel="license">
                  {licence}
                </a>
                ){i < PHOTO_CREDITS.length - 1 ? "; " : ". "}
              </Fragment>
            ))}
            <T k="footer.tm" />
          </p>
        </div>
        <a className="footer-top" href="#top">
          <T k="ui.top" fx="fade" />
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M8 13V3M4 7l4-4 4 4" />
          </svg>
        </a>
      </div>
    </footer>
  );
}
