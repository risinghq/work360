import { Title } from "@solidjs/meta";
import { Show } from "solid-js";

import { RecordIndexProvider } from "../context/record-index-context";
import { createRecordIndexController } from "../model/controller";
import type { RecordIndexDefinition } from "../model/definition";
import { RecordIndexCalendar } from "./calendar";
import { RecordIndexHeader } from "./header";
import { RecordIndexKanban } from "./kanban";
import { RecordIndexPageHeader } from "./record-index-page-header";
import { RecordIndexTableContainer } from "./table-container";

export function RecordIndexScreen<T extends { id: string }>(props: {
  definition: RecordIndexDefinition<T>;
}) {
  const controller = createRecordIndexController(props.definition);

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
        <Show
          when={
            controller.layout?.value() === "kanban" &&
            controller.definition.kanban
          }
          fallback={
            <Show
              when={
                controller.layout?.value() === "calendar" &&
                controller.definition.calendar
              }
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
          }
        >
          {(config) => (
            <RecordIndexKanban
              rows={controller.source().rows}
              config={config()}
              onOpen={(row) => controller.definition.onRowOpen?.(row)}
              groupKey={controller.layout?.groupBy.value()}
              onGroup={(key) => controller.layout?.groupBy.set(key)}
            />
          )}
        </Show>
      </div>
    </RecordIndexProvider>
  );
}
