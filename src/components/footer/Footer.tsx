import { Fragment } from "react";
import { T } from "@/i18n/T";

const CREDITS = [
  ["https://commons.wikimedia.org/wiki/File:Skateboard_upside.jpg", "Cynroya", "CC0"],
  ["https://commons.wikimedia.org/wiki/File:Monarch_electric_guitar_body.jpg", "Elmschrat", "CC BY-SA 4.0"],
  [
    "https://commons.wikimedia.org/wiki/File:Night_Sky_Stars_Trees_02.jpg",
    "Michael J. Bennett",
    "CC BY-SA 3.0",
  ],
] as const;

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <T as="p" k="footer.line" fx="scramble" className="footer-line" />
        <div className="footer-meta">
          <T as="p" k="footer.copy" />
          <p className="credits">
            <T k="footer.photos" />{" "}
            {CREDITS.map(([href, author, licence], i) => (
              <Fragment key={href}>
                <a href={href}>{author}</a> ({licence}){i < CREDITS.length - 1 ? ", " : ". "}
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
