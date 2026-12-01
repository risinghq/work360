import { For } from "solid-js";

import { DocsShell } from "~/features/docs/components/docs-shell";
import { docGroups } from "~/features/docs/registry";

import styles from "./docs.module.css";

export default function DocsPage() {
  return (
    <DocsShell>
      <div class={styles.pageTitle}>
        <span class={styles.titleMuted}>Centro de</span>
        <span class={styles.titleBold}>ayuda</span>
      </div>
      <For each={docGroups}>
        {(group) => (
          <section class={styles.indexGroup}>
            <h2 class={styles.groupName}>{group.name}</h2>
            <div class={styles.docList}>
              <For each={group.entries}>
                {(doc) => (
                  <a href={`/docs/${doc.slug}`} class={styles.docCard}>
                    <div class={styles.docCardTitle}>{doc.title}</div>
                    <div class={styles.docCardDesc}>{doc.description}</div>
                  </a>
                )}
              </For>
            </div>
          </section>
        )}
      </For>
    </DocsShell>
  );
}
