import { action } from "@solidjs/router";
import { respond } from "@solidjs/web";

import { logVisit } from "~/rpc/activities/actions";
import { companyQuery } from "~/rpc/companies/queries";

export const logVisitMutation = action(
  async (input: {
    organizationId: string;
    outcomeId: string;
    notes: string;
    position: {
      latitude: number;
      longitude: number;
      accuracyMeters: number | null;
    } | null;
  }) =>
    respond(await logVisit(input), {
      revalidate: [companyQuery.key],
    }),
  "logVisit",
);
