import { T } from "@/i18n/T";

const EMAIL = "contact@giovannyorsini.dev";
const SOCIALS = [
  { name: "LinkedIn", href: "https://www.linkedin.com/in/giovanny-orsini" },
  { name: "GitHub", href: "https://github.com/giovannyorsini" },
];

export function Contact() {
  return (
    <section className="section contact" id="contact" aria-labelledby="contact-h">
      <div className="wrap grid">
        <T as="h2" k="contact.h" fx="scramble" className="contact-h cond" id="contact-h" data-reveal="" />
        <div className="contact-main" data-reveal="" data-m-gaps="">
          <T as="p" k="x4.avail" fx="fade" className="contact-avail" />
          <T as="p" k="contact.sub" fx="fade" className="contact-sub" />
          <T
            as="a"
            k="contact.cta"
            fx="scramble"
            className="btn btn-primary contact-cta"
            href={`mailto:${EMAIL}`}
          />
          <p className="mail-line">
            <T k="contact.mailAlt" />{" "}
            <a className="link-u" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>
          </p>
          <p className="ct-time" hidden>
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <circle cx="8" cy="8" r="5.8" />
              <path d="M8 4.8V8l2.2 1.4" />
            </svg>
            <span className="ct-time-t" />
          </p>
        </div>
        <div className="socials" data-reveal="">
          <ul>
            {SOCIALS.map(({ name, href }) => (
              <li key={name}>
                <a href={href} target="_blank" rel="noopener">
                  <span className="link-u">{name}</span>
                  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                    <path d="M5 11 11 5M6 5h5v5" />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
