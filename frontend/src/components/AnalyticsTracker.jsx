import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useSiteAnalyticsStore, normalizeTrackPath } from '../stores/useSiteAnalyticsStore';

/**
 * Tracks route opens ('enter') and route/tab exits ('leave' with duration) across public pages.
 */
export default function AnalyticsTracker() {
  const location = useLocation();
  const trackPageEnter = useSiteAnalyticsStore((s) => s.trackPageEnter);
  const trackPageLeave = useSiteAnalyticsStore((s) => s.trackPageLeave);

  const activePathRef = useRef(null);
  const enteredAtRef = useRef(Date.now());

  useEffect(() => {
    const nextPath = normalizeTrackPath(location.pathname);

    if (activePathRef.current && activePathRef.current !== nextPath) {
      const duration = Date.now() - enteredAtRef.current;
      trackPageLeave(activePathRef.current, duration);
    }

    activePathRef.current = nextPath;
    enteredAtRef.current = Date.now();
    trackPageEnter(nextPath);
  }, [location.pathname, trackPageEnter, trackPageLeave]);

  useEffect(() => {
    const handleUnloadOrHide = () => {
      if (document.visibilityState === 'hidden' || document.visibilityState === undefined) {
        if (activePathRef.current) {
          const duration = Date.now() - enteredAtRef.current;
          trackPageLeave(activePathRef.current, duration);
          // Reset timer so returning to tab doesn't double-count idle background time
          enteredAtRef.current = Date.now();
        }
      }
    };

    window.addEventListener('pagehide', handleUnloadOrHide);
    document.addEventListener('visibilitychange', handleUnloadOrHide);
    return () => {
      window.removeEventListener('pagehide', handleUnloadOrHide);
      document.removeEventListener('visibilitychange', handleUnloadOrHide);
    };
  }, [trackPageLeave]);

  return null;
}
