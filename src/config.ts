// Environment configuration

/** Whether to enable external scripts on this deployment. Controlled by VITE_ENABLE_EXTERNAL_SCRIPTS env. */
export const ENABLE_EXTERNAL_SCRIPTS = import.meta.env.VITE_ENABLE_EXTERNAL_SCRIPTS === 'true';

// AdSense publisher ID (approved 2026-09-11)
export const EXTERNAL_SCRIPT_CLIENT_ID = 'ca-pub-4516753695428109';

/* Ad unit shown in the loading screen while the hand-tracking model
 * downloads (AdSense unit `gsw-load-1`). The loading screen is the one
 * place every player passes through and 63% of loads last >=3s, so it is
 * the only in-app surface that can carry a unit without covering the
 * instrument itself. Kept separate from the reading-area slots so the two
 * placements report independently. */
export const LOADING_AD_SLOT = '1655254525';

/* ─── Pro (hosted build) link ─────────────────────────────────────────
 *
 * The free site advertises the hosted Pro build but never gates anything.
 * This repo carries the public URL and neutral feature wording only —
 * no pricing, plans or commercial terms (see docs/bridge/contract.md).
 * The same URL is written out literally in the static pages
 * (index.html, gesture-synth.html, public/*.html), which Vite does not
 * process; keep them in sync when this changes. */

/** Hosted Pro build (root URL — the site routes from there). */
export const PRO_URL = 'https://gesturesynthweld.app/';

/** Campaign tag for outbound links from the free site. */
export const PRO_UTM_CAMPAIGN = 'wave-2026-10';

/** Outbound Pro link tagged with the surface that produced the click. */
export function proUrl(content: string): string {
  const url = new URL(PRO_URL);
  url.searchParams.set('utm_source', 'free-site');
  url.searchParams.set('utm_medium', 'in-app');
  url.searchParams.set('utm_campaign', PRO_UTM_CAMPAIGN);
  url.searchParams.set('utm_content', content);
  return url.toString();
}

/* ─── Affiliate (Beatport Group programme) ────────────────────────────
 *
 * Plugin Boutique / Beatport / DJcity. The id below is a public credit tag,
 * not a secret — the same `a_aid` also appears literally in the static
 * content pages, which this file does not reach. A fork must replace it, or
 * its visitors' clicks will credit this project (see README). */

/** Affiliate destination for the landing-screen line. */
export const AFFILIATE_URL = 'https://www.pluginboutique.com/?a_aid=iw3298ya3o9h5';

/* ─── December cross-promo (2026-12-04) ───────────────────────────────
 *
 * A friendship advent calendar by the same maker. It only exists from
 * December 1 to 24 — after Christmas Eve the house has no doors left to
 * open — so the landing card is time-boxed to the same window and
 * retires itself. Nothing to remember in January.
 *
 * UTM-tagged so the other site can see which surface sent the visit. */

const ADVENT_URL_BASE = 'https://friendshipadvent.com/';

/** Landing card destination, tagged for the advent site's analytics. */
export const ADVENT_URL = `${ADVENT_URL_BASE}?utm_source=gesturesynthweld&utm_medium=in-app&utm_campaign=advent-2026-12&utm_content=landing`;

/** Local midnight after December 24 — the card disappears on its own. */
const ADVENT_END = Date.parse('2026-12-25T00:00:00');

/** True while the December cross-promo is still worth showing. */
export function adventPromoActive(now = Date.now()): boolean {
  return now < ADVENT_END;
}

/**
 * Doors still waiting to be opened, counting today's.
 * 24 on December 1, 1 on Christmas Eve — after that the card is gone, so
 * there is no zero case to render.
 *
 * The card shows this so it reads as a live thing with a deadline rather
 * than a static banner: the number drops every morning on its own.
 */
export function adventDoorsLeft(now = Date.now()): number {
  const d = new Date(now);
  if (d.getMonth() !== 11) return 24;
  return Math.max(1, 25 - d.getDate());
}
