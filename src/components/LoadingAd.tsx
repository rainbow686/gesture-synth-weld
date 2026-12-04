import { useEffect, useRef, useState } from 'react';
import { EXTERNAL_SCRIPT_CLIENT_ID, LOADING_AD_SLOT } from '../config';

/** How long to wait for the async AdSense script before giving up on this load. */
const SCRIPT_WAIT_MS = 2500;
/** How long a pushed slot may stay unfilled before the box stops reserving space. */
const FILL_TIMEOUT_MS = 5000;

/** Above this width the 300x250 rectangle has room to breathe. */
const AD_WIDTH = 300;
const AD_WIDTH_NARROW = 250;

type AdsWindow = { adsbygoogle?: { push?: (ad: unknown) => void } };

/**
 * AdSense unit rendered under the loading card while the hand-tracking
 * model downloads.
 *
 * Placement rules this respects:
 *  - It sits BELOW the loading card, never over it, and never over the
 *    instrument — the play area stays ad-free once the camera starts.
 *  - It unmounts the moment the card starts fading, and is hidden on
 *    viewports too short to fit both without pushing Cancel off screen.
 *  - It collapses to nothing when the slot does not fill — ad blockers,
 *    offline, mainland networks, or simply no ad sold — so a blocked
 *    request never leaves a blank box behind.
 *
 * Note: the AdSense script REPLACES window.adsbygoogle with its own object
 * (not an Array), so the usual Array.isArray guard is wrong here; check for
 * a push method instead.
 */
export function LoadingAd() {
  const insRef = useRef<HTMLModElement | null>(null);
  const [state, setState] = useState<'pending' | 'filled' | 'empty'>('pending');

  useEffect(() => {
    const el = insRef.current;
    if (!el) return;

    let cancelled = false;
    let observer: MutationObserver | null = null;
    let pollTimer = 0;
    let fillTimer = 0;

    const read = () => {
      const status = el.getAttribute('data-ad-status');
      if (status === 'filled') setState((s) => (s === 'filled' ? s : 'filled'));
      // AdSense reports more than one "no ad" state: `unfilled`, and the newer
      // `unfill-optimized` (the request was suppressed to optimise fill). Match
      // the prefix — otherwise the box keeps reserving space until the timeout.
      else if (status && status.startsWith('unfill')) setState((s) => (s === 'empty' ? s : 'empty'));
    };

    const push = () => {
      const w = window as unknown as AdsWindow;
      if (!w.adsbygoogle || typeof w.adsbygoogle.push !== 'function') return false;
      try {
        w.adsbygoogle.push({});
      } catch {
        /* AdSense throws when the same <ins> is pushed twice — harmless */
      }
      return true;
    };

    const startWatching = () => {
      if (cancelled) return;
      read();
      observer = new MutationObserver(read);
      observer.observe(el, { attributes: true, attributeFilter: ['data-ad-status'] });
      fillTimer = window.setTimeout(() => {
        setState((s) => (s === 'pending' ? 'empty' : s));
      }, FILL_TIMEOUT_MS);
    };

    if (push()) {
      startWatching();
    } else {
      // The script is async — it usually lands well before anyone presses
      // Start, but on a cold, fast click it can still be in flight.
      const began = performance.now();
      pollTimer = window.setInterval(() => {
        if (cancelled) return;
        if (push()) {
          window.clearInterval(pollTimer);
          startWatching();
        } else if (performance.now() - began > SCRIPT_WAIT_MS) {
          window.clearInterval(pollTimer);
          setState('empty');
        }
      }, 150);
    }

    return () => {
      cancelled = true;
      window.clearInterval(pollTimer);
      window.clearTimeout(fillTimer);
      observer?.disconnect();
    };
  }, []);

  if (state === 'empty') return null;

  // A fixed rectangle, not "auto": with data-full-width-responsive the unit
  // expands to the VIEWPORT width rather than this card, which overflowed the
  // panel (measured 390x390 inside a 322px column on a 390px phone).
  const width = window.innerWidth < 360 ? AD_WIDTH_NARROW : AD_WIDTH;

  return (
    <div className={`loading-ad${state === 'pending' ? ' loading-ad-pending' : ''}`} style={{ width }}>
      <ins
        ref={insRef}
        className="adsbygoogle"
        style={{ display: 'block', width: '100%' }}
        data-ad-client={EXTERNAL_SCRIPT_CLIENT_ID}
        data-ad-slot={LOADING_AD_SLOT}
        data-ad-format="rectangle"
      />
    </div>
  );
}
