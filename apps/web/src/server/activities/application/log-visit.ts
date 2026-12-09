import { fail, type DomainError } from "~/domain/errors";
import type {
  ActivityId,
  ActivityOutcomeId,
  BranchId,
  OrganizationId,
  UserId,
} from "~/domain/ids";
import type { CompaniesRepo } from "~/server/companies/infrastructure/companies-repo";
import { Err, Ok, type Result } from "~/shared/result";

import type { ActivitiesRepo } from "../infrastructure/activities-repo";
import type { OutcomesRepo } from "../infrastructure/outcomes-repo";

export type VisitPosition = {
  latitude: number;
  longitude: number;
  accuracyMeters: number | null;
};

export type LogVisitCommand = {
  actorUserId: UserId;
  branchId: BranchId;
  organizationId: OrganizationId;
  outcomeId: ActivityOutcomeId;
  notes: string | null;
  // Where the seller stood at the tap. A visit without it is still saved.
  position: VisitPosition | null;
  at: Date;
};

export type LogVisitRepos = {
  activities: Pick<ActivitiesRepo, "create">;
  outcomes: Pick<OutcomesRepo, "findLive">;
  companies: Pick<CompaniesRepo, "exists" | "pinFromVisit">;
};

// Logs a field visit to a company: who, when, the result and where. The first
// visit with a position pins the company. Run it inside the caller's
// transaction.
export async function logVisit(
  command: LogVisitCommand,
  repos: LogVisitRepos,
): Promise<Result<ActivityId, DomainError>> {
  const outcome = await repos.outcomes.findLive(command.outcomeId);
  if (!outcome || outcome.channel !== "visit") {
    return Err(fail("activity_outcome_not_found"));
  }
  if (!(await repos.companies.exists(command.organizationId))) {
    return Err(fail("company_not_found"));
  }

  const id = await repos.activities.create({
    channel: "visit",
    userId: command.actorUserId,
    branchId: command.branchId,
    organizationId: command.organizationId,
    subject: null,
    phone: null,
    source: "manual",
    startedAt: command.at,
    endedAt: command.at,
    outcomeId: outcome.id,
    notes: command.notes,
    position: command.position,
  });
  if (command.position) {
    await repos.companies.pinFromVisit(
      command.organizationId,
      command.position,
    );
  }
  return Ok(id);
}
