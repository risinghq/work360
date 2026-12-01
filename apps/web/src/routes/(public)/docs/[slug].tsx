import { useParams } from "@solidjs/router";
import { Show } from "solid-js";

import { DocsShell } from "~/features/docs/components/docs-shell";
import { getDocBySlug } from "~/features/docs/registry";

import styles from "./docs.module.css";
import proseStyles from "~/components/layout/prose.module.css";

export default function DocSlugPage() {
  const params = useParams();
  const doc = () => getDocBySlug(params.slug);

  return (
    <DocsShell>
      <Show when={doc()}>
        {(entry) => {
          const Content = entry().content;
          return (
            <article class={styles.article}>
              <div
                class={`${proseStyles.prose} ${proseStyles.withNativeDetails}`}
              >
                <Content />
              </div>
            </article>
          );
        }}
      </Show>
      <Show when={!doc()}>
        <p class={styles.notFound}>Página no encontrada.</p>
      </Show>
    </DocsShell>
  );
}
