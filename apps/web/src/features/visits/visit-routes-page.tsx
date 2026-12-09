import { useNavigate } from "@solidjs/router";
import { createMemo, createSignal, For, Loading, Show } from "solid-js";

import { Input } from "~/components/ui/input/input";
import { Select } from "~/components/ui/input/select";
import { MapView, type MapPin } from "~/components/ui/map/map-view";
import type { VisitRouteView } from "~/contracts/activities/views";
import { appCalendarDateAt, formatAppDateTime } from "~/domain/time/app-time";
import { parseCalendarDate } from "~/domain/time/calendar-date";
import { visitRoutesQuery } from "~/rpc/activities/queries";

import styles from "./visit-routes-page.module.css";

function routePins(route: VisitRouteView): MapPin[] {
  return route.stops.map((stop, index) => ({
    id: stop.companyId,
    label: stop.companyName,
    detail: formatAppDateTime(stop.at),
    latitude: stop.latitude,
    longitude: stop.longitude,
    exact: true,
    stop: index + 1,
  }));
}

// A day of field visits: one executive at a time, stops numbered in the order
// they were logged and joined by a line.
export function VisitRoutesPage() {
  const navigate = useNavigate();
  const [day, setDay] = createSignal(appCalendarDateAt(new Date()));
  const [picked, setPicked] = createSignal<string | null>(null);
  const routes = createMemo(() => visitRoutesQuery(day()));
  const route = createMemo(
    () => routes().find((each) => each.userId === picked()) ?? routes()[0],
  );

  return (
    <div class={styles.page}>
      <div class={styles.filters}>
        <Input
          label="Día"
          type="date"
          value={day()}
          onInput={(event) => {
            const value = event.currentTarget.value;
            const parsed = parseCalendarDate(value);
            if (parsed) setDay(parsed);
          }}
        />
        <Show when={routes().length > 0}>
          <Select
            label="Ejecutivo"
            value={route()?.userId}
            onInput={(event) => setPicked(event.currentTarget.value)}
          >
            <For each={routes()}>
              {(each) => (
                <option value={each.userId}>
                  {each.userName} ({each.stops.length})
                </option>
              )}
            </For>
          </Select>
        </Show>
      </div>
      <Loading>
        <Show
          when={route()}
          fallback={<p class={styles.empty}>No hay visitas con ubicación.</p>}
        >
          {(current) => (
            <MapView
              label="Ruta del día"
              route
              pins={routePins(current())}
              onOpen={(id) => navigate(`/companies/${id}`)}
            />
          )}
        </Show>
      </Loading>
    </div>
  );
}
