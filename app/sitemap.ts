import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { RETIRED_SERVICES, getPostParams, getProjectSlugs, getServiceSlugs } from "@/lib/cms";

const BASE_URL = "https://noovadata.com";

/** Fixed pages; services, projects and articles are added from Sanity below. */
const FIXED_PATHS = ["", "/work", "/events", "/services", "/studio", "/team", "/privacy", "/cookies"];

function localizedUrl(locale: string, path: string) {
  const prefix = locale === routing.defaultLocale ? "" : `/${locale}`;
  return `${BASE_URL}${prefix}${path}`;
}

/** Pages that only exist in English (served at the English URL in every locale). */
const ENGLISH_ONLY = ["/brand-growth-audit", "/website-checker", "/book"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, projects, posts] = await Promise.all([getServiceSlugs(), getProjectSlugs(), getPostParams()]);
  const PATHS = [
    ...FIXED_PATHS,
    ...services.filter((s) => !RETIRED_SERVICES.includes(s)).map((s) => `/${s}`),
    ...projects.map((slug) => `/work/${slug}`),
  ];
  // Articles are written in one language each.
  const articles = posts.map((p) => ({ url: localizedUrl(p.locale, `/insights/${p.slug}`), lastModified: new Date() }));

  const englishOnly = ENGLISH_ONLY.map((path) => ({
    url: `${BASE_URL}${path}`,
    lastModified: new Date(),
  }));
  return [
    ...englishOnly,
    ...articles,
    ...PATHS.flatMap((path) =>
      routing.locales.map((locale) => ({
        url: localizedUrl(locale, path),
        lastModified: new Date(),
        alternates: {
          languages: Object.fromEntries(
            routing.locales.map((l) => [l, localizedUrl(l, path)])
          ),
        },
      }))
    ),
  ];
}
