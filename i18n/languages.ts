/**
 * Switch for the Albanian (sq) version of the site.
 *
 * false = the site is English-only: no language switcher or popup, no
 * Albanian pages in the sitemap or hreflang tags, and every /sq/… URL
 * redirects (temporarily) to its English page. The Albanian copy is kept in
 * messages/sq.json and in Sanity, so turning it back on loses nothing.
 *
 * true = English + Albanian, as before.
 */
export const SHOW_ALBANIAN = false;
