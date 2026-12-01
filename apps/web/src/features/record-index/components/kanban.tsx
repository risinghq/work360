import { createMemo, createSignal, For } from "solid-js";

import styles from "./kanban.module.css";

export type KanbanConfig<T> = {
  // The fields a board can group by. A column is one value of the field.
  groupBy: ReadonlyArray<{
    key: string;
    label: string;
    of: (row: T) => string;
  }>;
  label: (row: T) => string;
  detail?: (row: T) => string;
};

export function RecordIndexKanban<T extends { id: string }>(props: {
  rows: ReadonlyArray<T>;
  config: KanbanConfig<T>;
  onOpen: (row: T) => void;
}) {
  const [groupKey, setGroupKey] = createSignal(props.config.groupBy[0]?.key);
  const group = () =>
    props.config.groupBy.find((item) => item.key === groupKey()) ??
    props.config.groupBy[0];

  const columns = createMemo(() => {
    const by = group();
    const byValue = new Map<string, T[]>();
    if (!by) return [];
    for (const row of props.rows) {
      const value = by.of(row);
      byValue.set(value, [...(byValue.get(value) ?? []), row]);
    }
    return [...byValue.entries()];
  });

  return (
    <div class={styles.kanban}>
      <label class={styles.bar}>
        Agrupar por
        <select
          value={group()?.key}
          onChange={(event) => setGroupKey(event.currentTarget.value)}
        >
          <For each={props.config.groupBy}>
            {(item) => <option value={item.key}>{item.label}</option>}
          </For>
        </select>
      </label>
      <div class={styles.board}>
        <For each={columns()}>
          {([value, rows]) => (
            <section class={styles.column}>
              <h3 class={styles.columnTitle}>
                {value} <span class={styles.count}>{rows.length}</span>
              </h3>
              <For each={rows}>
                {(row) => (
                  <button
                    type="button"
                    class={styles.card}
                    onClick={() => props.onOpen(row)}
                  >
                    <span>{props.config.label(row)}</span>
                    <span class={styles.detail}>
                      {props.config.detail?.(row)}
                    </span>
                  </button>
                )}
              </For>
            </section>
          )}
        </For>
      </div>
    </div>
  );
}
