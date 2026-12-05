import { type JSX } from "@solidjs/web";
import { clsx } from "clsx";
import { omit, Show } from "solid-js";

import styles from "./top-bar-action-button.module.css";

interface TopBarActionButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
  "aria-label": string;
  children: JSX.Element;
  label?: string;
  hotkeys?: string;
  iconOnly?: boolean;
  buttonClass?: string;
}

export function TopBarActionButton(props: TopBarActionButtonProps) {
  const rest = omit(
    props,
    "children",
    "label",
    "hotkeys",
    "iconOnly",
    "class",
    "buttonClass",
    "type",
  );

  return (
    <div class={clsx(styles.root, props.class)}>
      <button
        {...rest}
        type={props.type ?? "button"}
        class={clsx(
          styles.control,
          props.iconOnly && styles.iconOnly,
          props.buttonClass,
        )}
      >
        <span class={styles.iconSlot}>{props.children}</span>
        <Show when={props.label || props.hotkeys}>
          <span class={styles.text}>
            <Show when={props.label}>
              <span class={styles.label}>{props.label}</span>
            </Show>
            <Show when={props.hotkeys}>
              <span class={styles.separator} aria-hidden="true" />
              <span class={styles.hotkeys}>{props.hotkeys}</span>
            </Show>
          </span>
        </Show>
      </button>
    </div>
  );
}
