"use client";

import { useEffect, useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useSiteSettings } from "@/components/SiteSettings";

/**
 * The masthead: a plain white bar, always visible. Monogram plus a two-line
 * wordmark (noova / the studio line) on the left; plain uppercase links on the
 * right, the current page marked with a hairline above it, and Contact last
 * with an arrow. On phones the links fold into a full-screen menu.
 * Logo, links, the studio line and Contact come from Sanity → Website settings.
 */
export default function SiteHeader() {
  const { logo, nav, headerCta, footer } = useSiteSettings();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the phone menu on navigation, and stop the page scrolling behind it.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const isCurrent = (href: string) =>
    !href.includes("#") && href !== "/" && (pathname === href || pathname.startsWith(`${href}/`));

  const links = [...nav, { ...headerCta, cta: true }];

  return (
    <header className="site-header" data-open={open}>
      <nav className="site-header__nav" aria-label="Primary">
        <Link className="site-header__brand" href="/" aria-label="noova — home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo.src} alt="" />
          <span className="site-header__wordmark" aria-hidden>
            <span className="brand-name">noova</span>
            {footer.studioLabel && <span>{footer.studioLabel}</span>}
          </span>
        </Link>

        <div className="site-header__links">
          {links.map((l, i) => (
            <Link
              key={`${l.href}-${i}`}
              href={l.href}
              aria-current={isCurrent(l.href) ? "page" : undefined}
            >
              {l.label}
              {"cta" in l && (
                <span className="site-header__arrow" aria-hidden>
                  ↗
                </span>
              )}
            </Link>
          ))}
          <LanguageSwitcher />
        </div>

        <button
          type="button"
          className="site-header__toggle"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </nav>

      {/* Phone menu */}
      <div id="site-menu" className="site-header__menu" hidden={!open}>
        {links.map((l, i) => (
          <Link
            key={`${l.href}-${i}`}
            href={l.href}
            aria-current={isCurrent(l.href) ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            {l.label}
            {"cta" in l && <span aria-hidden> ↗</span>}
          </Link>
        ))}
      </div>
    </header>
  );
}
