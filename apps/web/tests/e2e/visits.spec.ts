import { expect, test } from "./fixtures";

const LIMA = { latitude: -12.0464, longitude: -77.0428 };

const ORGANIZATION_ID = "0e2e0000-0000-7000-8000-0000000000a1";

test.describe("field visits", () => {
  test.beforeEach(({ workerData }) => {
    workerData.workspace.run(
      `insert into organizations (
         id, ruc, legal_name, line_of_business, address, district,
         province, department, created_at
       ) values (?, '20123456789', 'Bodega E2E SAC', 'Comercio',
         'Av. Lima 100', 'Lima', 'Lima', 'Lima', ?)`,
      ORGANIZATION_ID,
      new Date().toISOString(),
    );
  });

  test("a visit logged on a company shows on the supervisor's route page", async ({
    signInAs,
  }) => {
    const supervisor = await signInAs("supervisor");
    await supervisor.context().grantPermissions(["geolocation"]);
    await supervisor.context().setGeolocation(LIMA);

    await supervisor.goto(`/companies/${ORGANIZATION_ID}`);

    await supervisor.getByRole("button", { name: "Registrar visita" }).click();
    await supervisor
      .getByRole("combobox", { name: "Resultado" })
      .selectOption({ label: "Visita realizada" });
    await supervisor
      .getByRole("button", { name: "Registrar", exact: true })
      .click();

    await expect(
      supervisor.getByText("Visita realizada").first(),
    ).toBeVisible();

    await supervisor.goto("/visits");
    await expect(
      supervisor.getByRole("combobox", { name: "Ejecutivo" }),
    ).toBeVisible();
    await expect(
      supervisor.getByText("No hay visitas con ubicación."),
    ).toHaveCount(0);
  });
});
