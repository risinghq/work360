export type CurrentPosition = {
  latitude: number;
  longitude: number;
  accuracyMeters: number | null;
};

const FIX_TIMEOUT_MS = 10_000;

// The device's position once, at the moment the seller logs a visit. Denied
// permission, no signal and a timeout all give null: the visit is still saved,
// flagged as having no location.
export function currentPosition(): Promise<CurrentPosition | null> {
  if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracyMeters: Number.isFinite(coords.accuracy)
            ? coords.accuracy
            : null,
        }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: FIX_TIMEOUT_MS, maximumAge: 30_000 },
    );
  });
}
