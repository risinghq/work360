import { createMemo, createSignal, For, Show } from "solid-js";

import {
  APP_MONTH_NAMES,
  appInstantFromInput,
  appWallClockAt,
} from "~/domain/time/app-time";

import styles from "./calendar.module.css";

const WEEKDAYS = ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"];
const DAY_MS = 86_400_000;
const CARD_LIMIT = 3;

type CalendarConfig<T> = {
  start: (row: T) => number;
  label: (row: T) => string;
  move?: {
    allowed: (row: T) => boolean;
    to: (row: T, start: number) => void;
  };
  // Makes a new row on a day; it gets that day at nine in the morning.
  create?: (start: number) => void;
};

type Layout = "month" | "week" | "day";

// A new item made from a day starts at nine in the morning, app time.
function nineAm(day: number): number {
  const date = new Date(day).toISOString().slice(0, 10);
  return appInstantFromInput(`${date}T09:00`)?.getTime() ?? day;
}

// A day is its app-time date, as UTC midnight milliseconds.
function dayKey(ms: number) {
  return Math.floor(appWallClockAt(ms).getTime() / DAY_MS) * DAY_MS;
}

function mondayOf(day: number) {
  const weekday = (new Date(day).getUTCDay() + 6) % 7;
  return day - weekday * DAY_MS;
}

function time(ms: number) {
  return appWallClockAt(ms).toISOString().slice(11, 16);
}

export function RecordIndexCalendar<T extends { id: string }>(props: {
  rows: ReadonlyArray<T>;
  config: CalendarConfig<T>;
  onOpen: (row: T) => void;
}) {
  const today = dayKey(Date.now());
  const [layout, setLayout] = createSignal<Layout>("month");
  const [dragged, setDragged] = createSignal<T>();
  const [anchor, setAnchor] = createSignal(today);

  const byDay = createMemo(() => {
    const groups = new Map<number, T[]>();
    for (const row of props.rows) {
      const key = dayKey(props.config.start(row));
      groups.set(key, [...(groups.get(key) ?? []), row]);
    }
    for (const rows of groups.values()) {
      rows.sort((a, b) => props.config.start(a) - props.config.start(b));
    }
    return groups;
  });

  const days = createMemo(() => {
    const day = anchor();
    if (layout() === "day") return [day];
    if (layout() === "week") {
      const first = mondayOf(day);
      return Array.from({ length: 7 }, (_, i) => first + i * DAY_MS);
    }
    const date = new Date(day);
    const first = mondayOf(
      Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1),
    );
    const last = Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0);
    const count = Math.ceil(((last - first) / DAY_MS + 1) / 7) * 7;
    return Array.from({ length: count }, (_, i) => first + i * DAY_MS);
  });

  const heading = () => {
    const date = new Date(anchor());
    const month = `${APP_MONTH_NAMES[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
    return layout() === "day" ? `${date.getUTCDate()} ${month}` : month;
  };

  function step(direction: 1 | -1) {
    const date = new Date(anchor());
    if (layout() === "day") {
      setAnchor(anchor() + direction * DAY_MS);
      return;
    }
    if (layout() === "week") {
      setAnchor(anchor() + direction * 7 * DAY_MS);
      return;
    }
    setAnchor(
      Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + direction, 1),
    );
  }

  const inMonth = (day: number) =>
    new Date(day).getUTCMonth() === new Date(anchor()).getUTCMonth();

  return (
    <div class={styles.calendar}>
      <div class={styles.bar}>
        <strong class={styles.heading}>{heading()}</strong>
        <button type="button" onClick={() => step(-1)} aria-label="Anterior">
          ‹
        </button>
        <button type="button" onClick={() => setAnchor(today)}>
          Hoy
        </button>
        <button type="button" onClick={() => step(1)} aria-label="Siguiente">
          ›
        </button>
        <span class={styles.spacer} />
        <button
          type="button"
          aria-pressed={layout() === "day" ? "true" : "false"}
          onClick={() => setLayout("day")}
        >
          Día
        </button>
        <button
          type="button"
          aria-pressed={layout() === "month" ? "true" : "false"}
          onClick={() => setLayout("month")}
        >
          Mes
        </button>
        <button
          type="button"
          aria-pressed={layout() === "week" ? "true" : "false"}
          onClick={() => setLayout("week")}
        >
          Semana
        </button>
      </div>
      <Show when={layout() !== "day"}>
        <div class={styles.weekdays}>
          <For each={WEEKDAYS}>{(name) => <span>{name}</span>}</For>
        </div>
      </Show>
      <div class={styles.grid} data-layout={layout()}>
        <For each={days()}>
          {(day) => {
            const rows = () => byDay().get(day) ?? [];
            const limit = () =>
              layout() === "month" ? CARD_LIMIT : rows().length;
            return (
              <div
                class={styles.day}
                data-today={day === today}
                data-outside={layout() === "month" && !inMonth(day)}
                onDragOver={(event) => {
                  if (dragged()) event.preventDefault();
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  const row = dragged();
                  setDragged(undefined);
                  if (!row) return;
                  const start = props.config.start(row);
                  if (dayKey(start) === day) return;
                  props.config.move?.to(row, start + (day - dayKey(start)));
                }}
              >
                <div class={styles.dayHead}>
                  <Show when={props.config.create}>
                    {(create) => (
                      <button
                        type="button"
                        class={styles.addDay}
                        aria-label="Nueva reunión este día"
                        onClick={() => create()(nineAm(day))}
                      >
                        +
                      </button>
                    )}
                  </Show>
                  <span class={styles.dayNumber}>
                    {new Date(day).getUTCDate()}
                  </span>
                </div>
                <For each={rows().slice(0, limit())}>
                  {(row) => (
                    <button
                      type="button"
                      class={styles.card}
                      draggable={
                        props.config.move?.allowed(row) ? "true" : "false"
                      }
                      onDragStart={() => setDragged(() => row)}
                      onDragEnd={() => setDragged(undefined)}
                      onClick={() => props.onOpen(row)}
                    >
                      <span class={styles.cardTime}>
                        {time(props.config.start(row))}
                      </span>{" "}
                      {props.config.label(row)}
                    </button>
                  )}
                </For>
                <Show when={rows().length > limit()}>
                  <span class={styles.more}>
                    +{rows().length - limit()} más
                  </span>
                </Show>
              </div>
            );
          }}
        </For>
      </div>
    </div>
  );
}
