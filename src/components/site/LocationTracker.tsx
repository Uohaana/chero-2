import { useEffect } from "react";
import { getPosition, hasGeoPermission, saveLocation } from "@/lib/geo";

const SESSION_KEY = "chero_loc_logged";

/**
 * Records the visitor's location once per browser session — but only when the
 * browser has ALREADY granted permission, so no page ever shows a surprise prompt.
 */
export function LocationTracker() {
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (sessionStorage.getItem(SESSION_KEY)) return;
        if (!(await hasGeoPermission())) return;
        const coords = await getPosition({ enableHighAccuracy: false, maximumAge: 300000 });
        if (cancelled) return;
        sessionStorage.setItem(SESSION_KEY, "1");
        await saveLocation(coords, null, "passive");
      } catch {
        /* silent */
      }
    })();
    return () => { cancelled = true; };
  }, []);
  return null;
}
