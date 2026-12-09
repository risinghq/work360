import { AppPage } from "~/components/layout/page";
import { VisitRoutesPage } from "~/features/visits/visit-routes-page";

export default function Visits() {
  return (
    <AppPage width="wide">
      <VisitRoutesPage />
    </AppPage>
  );
}
