import type { Kysely } from "kysely";

import { shortName } from "~/domain/identity/display-name";
import type { UserId } from "~/domain/ids";
import type { InstantRange } from "~/domain/time/app-time";
import type { WorkspaceDatabase } from "~/server/platform/database/types";

export type LocatedVisit = {
  id: string;
  userId: string;
  userName: string;
  startedAt: Date;
  organizationId: string;
  companyName: string;
  latitude: number;
  longitude: number;
  outcomeLabel: string | null;
};

// Visits that carry a GPS position, for the supervisor's route map.
export function createVisitsReader(db: Kysely<WorkspaceDatabase>) {
  return {
    // `onlyUserId` limits the read to one user's own visits.
    async listLocated(
      range: InstantRange,
      onlyUserId: UserId | null,
    ): Promise<LocatedVisit[]> {
      let query = db
        .selectFrom("activities as a")
        .innerJoin("members as u", "u.user_id", "a.user_id")
        .innerJoin("organizations as o", "o.id", "a.organization_id")
        .leftJoin("activity_outcomes as oc", "oc.id", "a.outcome_id")
        .select([
          "a.id",
          "a.user_id",
          "a.started_at",
          "a.organization_id",
          "a.latitude",
          "a.longitude",
          "u.names",
          "u.first_surname",
          "u.second_surname",
          "o.legal_name",
          "o.ruc",
          "oc.label as outcome_label",
        ])
        .where("a.channel", "=", "visit")
        .where("a.latitude", "is not", null)
        .where("a.longitude", "is not", null)
        .where("a.started_at", ">=", range.start)
        .where("a.started_at", "<", range.endExclusive);
      if (onlyUserId !== null) {
        query = query.where("a.user_id", "=", onlyUserId);
      }
      const rows = await query.orderBy("a.started_at").execute();
      return rows.flatMap((row) =>
        row.latitude === null || row.longitude === null
          ? []
          : [
              {
                id: row.id,
                userId: row.user_id,
                userName: shortName(row),
                startedAt: row.started_at,
                organizationId: row.organization_id,
                companyName: row.legal_name ?? row.ruc,
                latitude: row.latitude,
                longitude: row.longitude,
                outcomeLabel: row.outcome_label,
              },
            ],
      );
    },
  };
}
