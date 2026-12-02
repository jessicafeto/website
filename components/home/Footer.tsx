"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import CookieSettingsLink from "@/components/consent/CookieSettingsLink";
import { useSiteSettings } from "@/components/SiteSettings";
import BrandName from "@/components/BrandName";

/**
 * Footer — plain white with ink text (the burgundy ground was removed on
 * 2 Dec 2026). Copy, links, social
 * profiles and addresses come from Sanity (Website settings + Contact); only
 * the legal link labels stay in messages/*.json.
 */
export default function Footer() {
  const t = useTranslations("footer");
  const { logo, footer, email, socials, offices } = useSiteSettings();

  return (
    <footer className="border-t border-rule bg-white">
      <div className="wrap py-24">
        <div className="grid gap-20 lg:grid-cols-[1.6fr_1fr]">
          {/* LEFT */}
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logo.src}
              alt={logo.alt || "noova"}
              className="h-10 w-auto opacity-95"
            />

            <div className="mt-10 max-w-[620px]">
              <p
                className="font-serif text-[1.45rem] leading-relaxed"
                style={{ color: "#1a1917" }}
              >
                {footer.tagline}
              </p>

              <p
                className="mt-5 font-sans text-[1rem] leading-8"
                style={{ color: "rgba(26,25,23,0.72)" }}
              >
                {footer.description}
              </p>
            </div>

            <a
              href={`mailto:${email}`}
              className="mt-12 inline-block font-sans font-normal text-[1.15rem] tracking-[0.01em] transition-opacity duration-300 hover:opacity-80"
              style={{ color: "#1a1917" }}
            >
              {email}
            </a>
          </div>

          {/* RIGHT */}
          <div className="grid grid-cols-2 gap-x-12 gap-y-12">
            {/* Navigation */}
            <div>
              <p
                className="mb-5 font-sans text-[0.72rem] uppercase tracking-[0.28em]"
                style={{ color: "rgba(26,25,23,0.5)" }}
              >
                {footer.navHeading}
              </p>

              <div className="flex flex-col gap-3">
                {footer.links.map((l, i) => (
                  <Link
                    key={`${l.href}-${i}`}
                    href={l.href}
                    className="font-sans text-[0.92rem] transition-opacity duration-300 hover:opacity-100"
                    style={{ color: "rgba(26,25,23,0.72)" }}
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Connect */}
            <div>
              <p
                className="mb-5 font-sans text-[0.72rem] uppercase tracking-[0.28em]"
                style={{ color: "rgba(26,25,23,0.5)" }}
              >
                {footer.connectHeading}
              </p>

              <div className="flex flex-col gap-3">
                {socials.map((so) => (
                  <a
                    key={so.url}
                    href={so.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-sans text-[0.92rem] transition-opacity duration-300 hover:opacity-100"
                    style={{ color: "rgba(26,25,23,0.72)" }}
                  >
                    {so.label}
                  </a>
                ))}
              </div>
            </div>

            {/* Studios — London, Tirana, … */}
            {offices.map((o) => (
              <div key={o.city}>
                <p
                  className="mb-5 font-sans text-[0.72rem] uppercase tracking-[0.28em]"
                  style={{ color: "rgba(26,25,23,0.5)" }}
                >
                  {o.city}
                </p>

                <p
                  className="font-sans text-[0.92rem] leading-7"
                  style={{ color: "rgba(26,25,23,0.72)" }}
                >
                  {o.lines.map((line, i) => (
                    <span key={i}>
                      {i > 0 && <br />}
                      {line}
                    </span>
                  ))}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div
          className="mt-20 h-px"
          style={{ backgroundColor: "#e0d9cc" }}
        />

        <div className="mt-8 flex flex-col items-center gap-6 text-center lg:flex-row lg:justify-between">
          <p
            className="font-sans text-[0.72rem] uppercase tracking-[0.24em]"
            style={{ color: "rgba(26,25,23,0.55)" }}
          >
            <BrandName text={footer.copyright} />
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-sans text-[0.72rem] uppercase tracking-[0.24em] text-[rgba(26,25,23,0.55)]">
            <Link
              href="/privacy"
              className="footer-legal transition-colors duration-300"
            >
              {t("privacy")}
            </Link>
            <Link
              href="/cookies"
              className="footer-legal transition-colors duration-300"
            >
              {t("cookiePolicy")}
            </Link>
            <CookieSettingsLink className="footer-legal uppercase tracking-[0.24em] transition-colors duration-300">
              {t("cookieSettings")}
            </CookieSettingsLink>
          </div>

          <p
            className="font-sans text-[0.72rem] uppercase tracking-[0.24em]"
            style={{ color: "rgba(26,25,23,0.55)" }}
          >
            {footer.studioLabel}
          </p>
        </div>

        {/* AI disclosure — one plain line */}
        {footer.note && (
        <p
          className="mt-8 text-center font-sans text-[0.75rem] leading-relaxed"
          style={{ color: "rgba(26,25,23,0.5)" }}
        >
          {footer.note}
        </p>
        )}
      </div>
    </footer>
  );
}
