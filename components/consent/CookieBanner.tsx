"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useConsent } from "./ConsentProvider";

const EASE = [0.2, 0.6, 0.2, 1] as [number, number, number, number];

/** First-visit banner, fixed to the bottom-left. Fades away once a choice is made. */
export default function CookieBanner() {
  const t = useTranslations("cookieBanner");
  const { ready, bannerVisible, prefsOpen, acceptAll, rejectNonEssential, openPreferences } =
    useConsent();

  const show = ready && bannerVisible && !prefsOpen;

  return (
    <AnimatePresence>
      {show && (
        <motion.aside
          role="region"
          aria-label="Cookie notice"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="fixed inset-x-3 bottom-3 z-[130] mx-auto max-w-[31rem] rounded-xl border border-rule bg-white p-5 shadow-[0_10px_40px_-12px_rgba(30,26,22,0.22)] sm:inset-x-auto sm:bottom-4 sm:left-6 sm:p-7"
        >
          <h2 className="font-sans font-bold tracking-[-0.01em] text-[1.05rem] sm:text-[1.3rem] leading-tight text-ink">
            {t("title")}
          </h2>

          <p className="mt-2 font-sans text-[0.85rem] leading-relaxed text-grey sm:mt-3 sm:text-[0.95rem]">
            {t.rich("body", {
              privacy: (chunks) => (
                <Link
                  href="/privacy"
                  className="text-oxblood underline underline-offset-2 hover:opacity-70"
                >
                  {chunks}
                </Link>
              ),
              cookies: (chunks) => (
                <Link
                  href="/cookies"
                  className="text-oxblood underline underline-offset-2 hover:opacity-70"
                >
                  {chunks}
                </Link>
              ),
            })}
          </p>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:mt-6 sm:flex sm:flex-wrap sm:gap-3">
            <button
              type="button"
              onClick={acceptAll}
              className="whitespace-nowrap rounded-full bg-oxblood px-3 py-3 font-sans sm:px-6 text-[0.72rem] uppercase tracking-[0.18em] text-white transition-opacity duration-300 hover:opacity-90"
            >
              {t("acceptAll")}
            </button>
            <button
              type="button"
              onClick={rejectNonEssential}
              className="whitespace-nowrap rounded-full border border-ink bg-white px-3 py-3 font-sans text-[0.72rem] uppercase tracking-[0.18em] text-ink transition-colors duration-300 hover:bg-ink hover:text-white sm:px-6"
            >
              {t("reject")}
            </button>
            <button
              type="button"
              onClick={openPreferences}
              className="whitespace-nowrap py-1 font-sans text-[0.72rem] uppercase tracking-[0.18em] text-ink underline underline-offset-4 transition-opacity duration-300 hover:opacity-70 sm:rounded-full sm:border sm:border-ink sm:bg-white sm:px-6 sm:py-3 sm:no-underline sm:hover:bg-ink sm:hover:text-white sm:hover:opacity-100"
            >
              {t("preferences")}
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
