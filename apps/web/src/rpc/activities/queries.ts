import { query } from "@solidjs/router";

import { listOutcomes, listVisitRoutes } from "~/server/activities/ui/queries";

export const outcomesQuery = query(async () => {
  "use server";
  return listOutcomes();
}, "activities.outcomes");

export const visitRoutesQuery = query(async (day: string) => {
  "use server";
  return listVisitRoutes({ day });
}, "activities.visits.routes");
