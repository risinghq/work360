import { createMemo, createSignal, For, Show } from "solid-js";

import { useSnackBar } from "~/components/feedback/snack-bar-manager/use-snack-bar";
import CalendarDays from "~/components/icons/calendar-days";
import Check from "~/components/icons/check";
import ChevronRight from "~/components/icons/chevron-right";
import GripVertical from "~/components/icons/grip-vertical";
import LayoutDashboard from "~/components/icons/layout-dashboard";
import Link from "~/components/icons/link";
import List from "~/components/icons/list";
import MapIcon from "~/components/icons/map";
import { Checkbox } from "~/components/ui/input/checkbox";

import { useRecordIndex } from "../../context/record-index-context";
import { DropdownMenuHeader } from "./menu-primitives";

import sharedStyles from "../../styles/menu.module.css";
import styles from "./view-bar.module.css";

type OptionsContentId = "menu" | "fields" | "layout";

const LAYOUTS = [
  { id: "table", label: "Tabla", icon: List },
  { id: "calendar", label: "Calendario", icon: CalendarDays },
  { id: "kanban", label: "Kanban", icon: LayoutDashboard },
  { id: "map", label: "Mapa", icon: MapIcon },
] as const;

export function OptionsDropdown(props: { onClose: () => void }) {
  const recordIndex = useRecordIndex();
  const [contentId, setContentId] = createSignal<OptionsContentId>("menu");

  const visibleFieldsCount = () => recordIndex.columns.visibleKeys().size;
  const columnsByKey = createMemo(
    () =>
      new Map(
        recordIndex.definition.columns.map((column) => [column.key, column]),
      ),
  );
  const [dragKey, setDragKey] = createSignal<string>();
  const [dropIndex, setDropIndex] = createSignal<number>();
  function endDrag() {
    setDragKey(undefined);
    setDropIndex(undefined);
  }
  const optionActions = () => recordIndex.definition.actions ?? [];

  const { enqueueSuccessSnackBar, enqueueErrorSnackBar } = useSnackBar();

  async function copyViewLink() {
    if (!navigator.clipboard) {
      enqueueErrorSnackBar(
        "El portapapeles no está disponible en este entorno",
      );
      return;
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
      enqueueSuccessSnackBar("Enlace copiado al portapapeles");
      props.onClose();
    } catch (caught) {
      console.error("Failed to copy link", caught);
      enqueueErrorSnackBar("Error al copiar el enlace");
    }
  }

  return (
    <Show
      when={contentId() === "menu"}
      fallback={
        <Show
          when={contentId() === "fields"}
          fallback={
            <>
              <DropdownMenuHeader
                title="Disposición"
                onClose={props.onClose}
                onBack={() => setContentId("menu")}
              />
              <div class={sharedStyles.menuScrollable}>
                <div class={sharedStyles.menuListbox} role="listbox">
                  <For
                    each={LAYOUTS.filter((option) =>
                      recordIndex.layout?.available.includes(option.id),
                    )}
                  >
                    {(option) => (
                      <button
                        type="button"
                        role="option"
                        aria-selected={
                          recordIndex.layout?.value() === option.id
                            ? "true"
                            : "false"
                        }
                        class={sharedStyles.menuItem}
                        onClick={() => recordIndex.layout?.set(option.id)}
                      >
                        <span class={sharedStyles.menuItemIcon}>
                          <option.icon size={16} />
                        </span>
                        <span class={styles.columnLabel}>{option.label}</span>
                        <Show when={recordIndex.layout?.value() === option.id}>
                          <Check size={14} />
                        </Show>
                      </button>
                    )}
                  </For>
                </div>
              </div>
            </>
          }
        >
          <>
            <DropdownMenuHeader
              title="Columnas"
              onClose={props.onClose}
              onBack={() => setContentId("menu")}
            />
            <div class={sharedStyles.menuScrollable}>
              <div class={sharedStyles.menuGroupLabel}>
                Columnas de la tabla
              </div>
              <div class={sharedStyles.menuListbox}>
                <For each={recordIndex.columns.layout()}>
                  {(field, index) => {
                    const column = () => columnsByKey().get(field.key);
                    const pinned = () => column()?.sticky === true;

                    return (
                      <div
                        class={styles.fieldRow}
                        draggable={pinned() ? "false" : "true"}
                        data-drop-target={
                          dropIndex() === index() && dragKey() !== field.key
                            ? "true"
                            : undefined
                        }
                        onDragStart={(event) => {
                          event.dataTransfer?.setData("text/plain", field.key);
                          setDragKey(field.key);
                        }}
                        onDragOver={(event) => {
                          if (!dragKey() || pinned()) return;
                          event.preventDefault();
                          setDropIndex(index());
                        }}
                        onDragEnd={endDrag}
                        onDrop={(event) => {
                          event.preventDefault();
                          const key = dragKey();
                          if (key && !pinned()) {
                            recordIndex.columns.move(key, index());
                          }
                          endDrag();
                        }}
                      >
                        <span class={styles.dragHandle} aria-hidden="true">
                          <Show when={!pinned()}>
                            <GripVertical size={14} />
                          </Show>
                        </span>
                        <Checkbox
                          class={sharedStyles.menuItem}
                          checked={field.visible}
                          disabled={
                            pinned() ||
                            (field.visible && visibleFieldsCount() === 1)
                          }
                          hoverable={false}
                          label={column()?.label ?? field.key}
                          onChange={() => recordIndex.columns.toggle(field.key)}
                        />
                      </div>
                    );
                  }}
                </For>
              </div>
            </div>
          </>
        </Show>
      }
    >
      <DropdownMenuHeader title="Opciones" onClose={props.onClose} />
      <div class={sharedStyles.menuScrollable}>
        <div class={sharedStyles.menuListbox}>
          <button
            type="button"
            class={sharedStyles.menuItem}
            onClick={() => setContentId("fields")}
          >
            <span class={sharedStyles.menuItemIcon}>
              <List size={16} />
            </span>
            <span class={styles.columnLabel}>Columnas</span>
            <span class={styles.visibleCount}>{visibleFieldsCount()}</span>
            <ChevronRight size={14} />
          </button>
          <Show when={recordIndex.layout}>
            <button
              type="button"
              class={sharedStyles.menuItem}
              onClick={() => setContentId("layout")}
            >
              <span class={sharedStyles.menuItemIcon}>
                <CalendarDays size={16} />
              </span>
              <span class={styles.columnLabel}>Disposición</span>
              <span class={styles.visibleCount}>
                {
                  LAYOUTS.find(
                    (option) => option.id === recordIndex.layout?.value(),
                  )?.label
                }
              </span>
              <ChevronRight size={14} />
            </button>
          </Show>
          <button
            type="button"
            class={sharedStyles.menuItem}
            onClick={() => {
              void copyViewLink();
            }}
          >
            <span class={sharedStyles.menuItemIcon}>
              <Link size={16} />
            </span>
            <span>Copiar enlace de vista</span>
          </button>
        </div>

        <Show when={optionActions().length > 0}>
          <>
            <div class={sharedStyles.menuSeparator} />
            <div class={sharedStyles.menuGroupLabel}>Acciones</div>
            <div class={sharedStyles.menuListbox}>
              <For each={optionActions()}>
                {(action) => (
                  <button
                    type="button"
                    class={sharedStyles.menuItem}
                    onClick={() => {
                      props.onClose();
                      void action.onClick();
                    }}
                  >
                    {action.label}
                  </button>
                )}
              </For>
            </div>
          </>
        </Show>
      </div>
    </Show>
  );
}
