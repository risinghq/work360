import type { OutcomeView, VisitRouteView } from "~/contracts/activities/views";
import { hasPermission } from "~/domain/auth/access/rbac";
import { appDayRange } from "~/domain/time/app-time";
import { getApplication } from "~/server/composition/application";
import { executeSessionServerFunction } from "~/server/platform/action";
import {
  parseObject,
  validationFail,
} from "~/server/platform/action/input-reader";
import { Ok } from "~/shared/result";

// Every member records results, so any session may read the list.
export function listOutcomes(): Promise<OutcomeView[]> {
  return executeSessionServerFunction({
    name: "activities.outcomes.list",
    access: { kind: "session" },
    execute: async () => Ok(await getApplication().activities.listOutcomes()),
  });
}

// A supervisor reads every executive's day; anyone else reads only their own.
export function listVisitRoutes(input: unknown): Promise<VisitRouteView[]> {
  return executeSessionServerFunction({
    name: "activities.visits.routes",
    access: { kind: "permission", permission: "campaign:work" },
    parse: () =>
      parseObject(input, validationFail, (r) => ({
        day: r.calendarDate("day"),
      })),
    execute: async (ctx, { day }) => {
      const seesAll = hasPermission(ctx.actor, "company:view:all");
      const visits = await getApplication().activities.listLocatedVisits(
        appDayRange(day),
        seesAll ? null : ctx.actor.userId,
      );
      const routes = new Map<string, VisitRouteView>();
      for (const visit of visits) {
        const route = routes.get(visit.userId) ?? {
          userId: visit.userId,
          userName: visit.userName,
          stops: [],
        };
        route.stops.push({
          id: visit.id,
          at: visit.startedAt.getTime(),
          companyId: visit.organizationId,
          companyName: visit.companyName,
          latitude: visit.latitude,
          longitude: visit.longitude,
          outcomeLabel: visit.outcomeLabel,
        });
        routes.set(visit.userId, route);
      }
      return Ok([...routes.values()]);
    },
  });
}
