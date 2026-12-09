import type { Kysely } from "kysely";

import type { ActivityOutcomeId, UserId } from "~/domain/ids";
import type { InstantRange } from "~/domain/time/app-time";
import { createCompaniesRepo } from "~/server/companies/infrastructure/companies-repo";
import type { WorkspaceDatabase } from "~/server/platform/database/types";
import { createExecutorUow } from "~/server/platform/database/uow";
import type { OperationContext } from "~/server/platform/operation/context";

import { logVisit, type LogVisitCommand } from "./application/log-visit";
import {
  archiveOutcome,
  createOutcome,
  toOutcomeView,
  updateOutcome,
  type UpdateOutcomeCommand,
} from "./application/outcomes-admin";
import type { OutcomeSeed } from "./domain/outcome-seed";
import { createActivitiesRepo } from "./infrastructure/activities-repo";
import { createOutcomesRepo } from "./infrastructure/outcomes-repo";
import { createVisitsReader } from "./infrastructure/visits-reader";

export function createActivitiesRuntime(deps: {
  executor: Kysely<WorkspaceDatabase>;
}) {
  const outcomes = createOutcomesRepo(deps.executor);
  const visits = createVisitsReader(deps.executor);
  const uow = createExecutorUow(deps.executor, (tx) => ({
    outcomes: createOutcomesRepo(tx),
  }));
  const visitUow = createExecutorUow(deps.executor, (tx) => ({
    activities: createActivitiesRepo(tx),
    outcomes: createOutcomesRepo(tx),
    companies: createCompaniesRepo(tx),
  }));

  return {
    logVisit: (
      command: Omit<LogVisitCommand, "at">,
      operation: OperationContext,
    ) =>
      visitUow.run((repos) =>
        logVisit({ ...command, at: operation.operationAt }, repos),
      ),
    listLocatedVisits: (range: InstantRange, onlyUserId: UserId | null) =>
      visits.listLocated(range, onlyUserId),
    listOutcomes: async () => (await outcomes.listLive()).map(toOutcomeView),
    createOutcome: (command: OutcomeSeed, operation: OperationContext) =>
      createOutcome(command, uow, operation),
    updateOutcome: (command: UpdateOutcomeCommand) =>
      updateOutcome(command, uow),
    archiveOutcome: (id: ActivityOutcomeId, operation: OperationContext) =>
      archiveOutcome(id, uow, operation),
  };
}

export type ActivitiesRuntime = ReturnType<typeof createActivitiesRuntime>;
