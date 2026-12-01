import { Title } from "@solidjs/meta";
import { createSignal, Show } from "solid-js";

import { RecordIndexProvider } from "../context/record-index-context";
import { createRecordIndexController } from "../model/controller";
import type { RecordIndexDefinition } from "../model/definition";
import { RecordIndexCalendar } from "./calendar";
import { RecordIndexHeader } from "./header";
import { RecordIndexPageHeader } from "./record-index-page-header";
import { RecordIndexTableContainer } from "./table-container";

import styles from "./calendar.module.css";

export function RecordIndexScreen<T extends { id: string }>(props: {
  definition: RecordIndexDefinition<T>;
}) {
  const controller = createRecordIndexController(props.definition);
  const [layout, setLayout] = createSignal<"table" | "calendar">("table");

  const pageTitle = () =>
    controller.definition.views
      ? `${controller.definition.title()} - ${controller.definition.object.label}`
      : controller.definition.object.label;

  return (
    <RecordIndexProvider value={controller}>
      <Title>{pageTitle()}</Title>

      <div class={controller.definition.class}>
        <RecordIndexPageHeader
          object={controller.definition.object}
          createAction={controller.definition.createAction}
        />
        <RecordIndexHeader />
        <Show when={controller.definition.calendar}>
          <div class={styles.layoutToggle} role="group" aria-label="Vista">
            <button
              type="button"
              aria-pressed={layout() === "table" ? "true" : "false"}
              onClick={() => setLayout("table")}
            >
              Tabla
            </button>
            <button
              type="button"
              aria-pressed={layout() === "calendar" ? "true" : "false"}
              onClick={() => setLayout("calendar")}
            >
              Calendario
            </button>
          </div>
        </Show>
        <Show
          when={layout() === "calendar" && controller.definition.calendar}
          fallback={<RecordIndexTableContainer controller={controller} />}
        >
          {(config) => (
            <RecordIndexCalendar
              rows={controller.source().rows}
              config={config()}
              onOpen={(row) => controller.definition.onRowOpen?.(row)}
            />
          )}
        </Show>
      </div>
    </RecordIndexProvider>
  );
}
