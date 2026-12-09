import { createEffect, onCleanup, onSettled } from "solid-js";

import styles from "./map-view.module.css";

export type MapPin = {
  id: string;
  label: string;
  detail?: string;
  latitude: number;
  longitude: number;
  // A guessed place is drawn hollow.
  exact?: boolean;
  // A route stop shows its number and joins the line in this order.
  stop?: number;
};

// OpenFreeMap serves free vector tiles with no key and no request limit.
const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
const ROUTE_SOURCE = "route";
// Lima, shown when nothing is pinned yet.
const DEFAULT_CENTER: [number, number] = [-77.0428, -12.0464];
const DEFAULT_ZOOM = 10;
const FIT_PADDING = 48;
const FIT_MAX_ZOOM = 16;

type MapLibre = typeof import("maplibre-gl");
type MapInstance = import("maplibre-gl").Map;
type MarkerInstance = import("maplibre-gl").Marker;
type GeoJSONSource = import("maplibre-gl").GeoJSONSource;

type Live = { lib: MapLibre; map: MapInstance; ready: boolean };

function routeLine(pins: ReadonlyArray<MapPin>): number[][] {
  const stops: Array<{ stop: number; at: number[] }> = [];
  for (const pin of pins) {
    if (pin.stop !== undefined) {
      stops.push({ stop: pin.stop, at: [pin.longitude, pin.latitude] });
    }
  }
  return stops.toSorted((a, b) => a.stop - b.stop).map((entry) => entry.at);
}

function pinButton(
  pin: MapPin,
  onOpen: ((id: string) => void) | undefined,
): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = (pin.exact === false ? styles.pinGuess : styles.pin) ?? "";
  button.setAttribute("aria-label", pin.label);
  button.title = pin.detail ? `${pin.label} · ${pin.detail}` : pin.label;
  button.textContent = pin.stop === undefined ? "" : String(pin.stop);
  button.addEventListener("click", () => onOpen?.(pin.id));
  return button;
}

// A MapLibre map with one button marker per pin. With `route`, the pins that
// carry a stop number are joined by a line in stop order.
export function MapView(props: {
  pins: ReadonlyArray<MapPin>;
  route?: boolean;
  onOpen?: (id: string) => void;
  label: string;
}) {
  let host: HTMLDivElement | null = null;
  let live: Live | null = null;
  let markers: MarkerInstance[] = [];

  function draw(): void {
    if (!live?.ready) {
      return;
    }
    const { lib, map } = live;
    for (const marker of markers) {
      marker.remove();
    }
    markers = props.pins.map((pin) =>
      new lib.Marker({ element: pinButton(pin, props.onOpen) })
        .setLngLat([pin.longitude, pin.latitude])
        .addTo(map),
    );

    const source = map.getSource<GeoJSONSource>(ROUTE_SOURCE);
    void source?.setData({
      type: "Feature",
      properties: {},
      geometry: {
        type: "LineString",
        coordinates: props.route ? routeLine(props.pins) : [],
      },
    });

    if (props.pins.length > 0) {
      const bounds = new lib.LngLatBounds();
      for (const pin of props.pins) {
        bounds.extend([pin.longitude, pin.latitude]);
      }
      map.fitBounds(bounds, {
        padding: FIT_PADDING,
        maxZoom: FIT_MAX_ZOOM,
        duration: 0,
      });
    }
  }

  onSettled(() => {
    let cancelled = false;
    void import("maplibre-gl").then((lib) => {
      if (cancelled || !host) {
        return undefined;
      }
      const map = new lib.Map({
        container: host,
        style: STYLE_URL,
        center: DEFAULT_CENTER,
        zoom: DEFAULT_ZOOM,
        attributionControl: { compact: true },
      });
      const state: Live = { lib, map, ready: false };
      live = state;
      map.addControl(new lib.NavigationControl({ showCompass: false }));
      map.on("load", () => {
        map.addSource(ROUTE_SOURCE, {
          type: "geojson",
          data: {
            type: "Feature",
            properties: {},
            geometry: { type: "LineString", coordinates: [] },
          },
        });
        map.addLayer({
          id: ROUTE_SOURCE,
          type: "line",
          source: ROUTE_SOURCE,
          paint: { "line-color": "#2563eb", "line-width": 3 },
        });
        state.ready = true;
        draw();
      });
      return undefined;
    });
    return () => {
      cancelled = true;
      live?.map.remove();
      live = null;
    };
  });

  onCleanup(() => {
    for (const marker of markers) {
      marker.remove();
    }
  });

  createEffect(
    () => [props.pins, props.route] as const,
    () => draw(),
  );

  return (
    <div
      ref={(el) => (host = el)}
      class={styles.map}
      role="region"
      aria-label={props.label}
    />
  );
}
