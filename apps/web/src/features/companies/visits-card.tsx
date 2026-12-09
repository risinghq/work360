import { useAction } from "@solidjs/router";
import { For, Show, createMemo, createSignal } from "solid-js";

import { useSnackBar } from "~/components/feedback/snack-bar-manager/use-snack-bar";
import Plus from "~/components/icons/plus";
import { useAuthenticatedSession } from "~/components/providers/authenticated-session-provider";
import { ConfirmDialog } from "~/components/ui/confirm-dialog";
import { Button } from "~/components/ui/input/button";
import { RecordChip } from "~/components/ui/record-chip/record-chip";
import type { CompanyDetailView } from "~/contracts/companies/views";
import { actionErrorMessage } from "~/contracts/errors";
import { hasPermission } from "~/domain/auth/access/rbac";
import { formatAppDateTime } from "~/domain/time/app-time";
import { logVisitMutation } from "~/features/companies/data/mutations";
import { currentPosition } from "~/features/companies/model/current-position";
import { OutcomePicker } from "~/features/outcomes/outcome-picker";
import {
  RelationCard,
  RelationItem,
} from "~/features/record-show/relations/relation-card";

// The company's visits, and the action that logs a new one. The position is
// read at the tap, once, so the visit shows where the seller stood.
export function VisitsRelationCard(props: {
  organizationId: string;
  activities: CompanyDetailView["activities"];
}) {
  const { currentUser } = useAuthenticatedSession();
  const { enqueueErrorSnackBar } = useSnackBar();
  const log = useAction(logVisitMutation);
  const visits = createMemo(() =>
    props.activities
      .filter((each) => each.channel === "visit")
      .toSorted((a, b) => b.startedAt - a.startedAt),
  );
  const [open, setOpen] = createSignal(false);
  const [outcomeId, setOutcomeId] = createSignal("");
  const [notes, setNotes] = createSignal("");
  const [saving, setSaving] = createSignal(false);

  function openDialog(): void {
    setOutcomeId("");
    setNotes("");
    setOpen(true);
  }

  async function save(): Promise<void> {
    setSaving(true);
    try {
      const position = await currentPosition();
      await log({
        organizationId: props.organizationId,
        outcomeId: outcomeId(),
        notes: notes(),
        position,
      });
      setOpen(false);
    } catch (caught: unknown) {
      enqueueErrorSnackBar(actionErrorMessage(caught));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <RelationCard
        title="Visitas"
        count={visits().length}
        action={
          <Show when={hasPermission(currentUser(), "campaign:work")}>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Registrar visita"
              title="Registrar visita"
              onClick={openDialog}
            >
              <Plus size={14} />
            </Button>
          </Show>
        }
      >
        <For each={visits()}>
          {(visit) => (
            <RelationItem
              chip={<RecordChip name={visit.userName} shape="round" />}
              meta={[formatAppDateTime(visit.startedAt), visit.outcomeLabel]
                .filter(Boolean)
                .join(" · ")}
            />
          )}
        </For>
      </RelationCard>
      <ConfirmDialog
        isOpen={open()}
        title="Registrar visita"
        description="Se guarda tu ubicación en este momento. Acepta el permiso de ubicación del navegador."
        confirmLabel="Registrar"
        variant="primary"
        loading={saving()}
        confirmDisabled={outcomeId() === ""}
        onConfirm={() => void save()}
        onClose={() => setOpen(false)}
      >
        <OutcomePicker
          outcomeId={outcomeId()}
          notes={notes()}
          disabled={saving()}
          onOutcome={setOutcomeId}
          onNotes={setNotes}
        />
      </ConfirmDialog>
    </>
  );
}
