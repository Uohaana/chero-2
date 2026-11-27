import { supabase } from "@/integrations/supabase/client";

export type Coords = { lat: number; lon: number; accuracy?: number };

export type GeoErrorKind = "unsupported" | "insecure" | "denied" | "unavailable" | "timeout";

export class GeoError extends Error {
  kind: GeoErrorKind;
  constructor(kind: GeoErrorKind, message: string) {
    super(message);
    this.kind = kind;
  }
}

export function geoMessage(kind: GeoErrorKind) {
  switch (kind) {
    case "unsupported":
      return "This browser does not support location detection.";
    case "insecure":
      return "Location needs a secure (https) connection. Open the site in a new tab and try again.";
    case "denied":
      return "Location permission is blocked. Allow location for this site (or open it in a new tab) and try again.";
    case "unavailable":
      return "Your device could not determine a location. Please type your address.";
    case "timeout":
      return "Location took too long. Please try again or type your address.";
  }
}

export function getPosition(opts?: PositionOptions): Promise<Coords> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      reject(new GeoError("unsupported", "no geolocation api"));
      return;
    }
    if (typeof window !== "undefined" && !window.isSecureContext) {
      reject(new GeoError("insecure", "insecure context"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        }),
      (err) => {
        const kind: GeoErrorKind =
          err.code === err.PERMISSION_DENIED
            ? "denied"
            : err.code === err.TIMEOUT
              ? "timeout"
              : "unavailable";
        reject(new GeoError(kind, err.message));
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000, ...opts },
    );
  });
}

/** true only when the browser already granted permission (no prompt triggered). */
export async function hasGeoPermission(): Promise<boolean> {
  try {
    if (typeof navigator === "undefined" || !navigator.permissions?.query) return false;
    const status = await navigator.permissions.query({ name: "geolocation" as PermissionName });
    return status.state === "granted";
  } catch {
    return false;
  }
}

export type SavedAddress = {
  street?: string | null;
  city?: string | null;
  governorate?: string | null;
  country?: string | null;
  display?: string | null;
};

export async function saveLocation(
  coords: Coords,
  address?: SavedAddress | null,
  source = "geolocation",
) {
  try {
    const { data } = await supabase.auth.getUser();
    await supabase.from("user_locations").insert({
      user_id: data.user?.id ?? null,
      latitude: coords.lat,
      longitude: coords.lon,
      accuracy: coords.accuracy ?? null,
      street: address?.street ?? null,
      city: address?.city ?? null,
      governorate: address?.governorate ?? null,
      country: address?.country ?? null,
      display: address?.display ?? null,
      source,
      user_agent: typeof navigator !== "undefined" ? navigator.userAgent : null,
    });
  } catch {
    /* location logging is best-effort */
  }
}
