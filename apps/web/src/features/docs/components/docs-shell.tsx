import { useLocation } from "@solidjs/router";
import type { JSX } from "@solidjs/web";
import { createMemo, createSignal, For, Show } from "solid-js";

import { docGroups } from "~/features/docs/registry";

import styles from "./docs-shell.module.css";

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

export function DocsShell(props: { children: JSX.Element }) {
  const location = useLocation();
  const [query, setQuery] = createSignal("");
  const groups = createMemo(() => {
    const needle = normalize(query().trim());
    if (!needle) return docGroups;
    return docGroups
      .map((group) => ({
        name: group.name,
        entries: group.entries.filter((entry) =>
          normalize(`${entry.title} ${entry.description}`).includes(needle),
        ),
      }))
      .filter((group) => group.entries.length > 0);
  });

  return (
    <div class={styles.shell}>
      <nav class={styles.sidebar} aria-label="Ayuda">
        <input
          type="search"
          class={styles.search}
          placeholder="Buscar en la ayuda"
          aria-label="Buscar en la ayuda"
          value={query()}
          onInput={(event) => setQuery(event.currentTarget.value)}
        />
        <For each={groups()}>
          {(group) => (
            <div class={styles.group}>
              <div class={styles.groupName}>{group.name}</div>
              <For each={group.entries}>
                {(entry) => (
                  <a
                    href={`/docs/${entry.slug}`}
                    class={
                      location.pathname === `/docs/${entry.slug}`
                        ? `${styles.navLink} ${styles.navLinkActive}`
                        : styles.navLink
                    }
                  >
                    {entry.title}
                  </a>
                )}
              </For>
            </div>
          )}
        </For>
        <Show when={groups().length === 0}>
          <p class={styles.noResults}>Sin resultados.</p>
        </Show>
      </nav>
      <main class={styles.main}>{props.children}</main>
    </div>
  );
}
