import { expect, test } from "./fixtures";

// Saving a view needs view:manage, which the superuser holds.
test.describe("cases board", () => {
  test("the layout stays on the saved view after a reload", async ({
    asSuperuser,
  }) => {
    await asSuperuser.goto("/cases");
    await asSuperuser.getByRole("button", { name: "Opciones" }).click();
    await asSuperuser.getByRole("button", { name: /Disposición/ }).click();

    await asSuperuser.getByRole("option", { name: "Kanban" }).click();
    await expect(asSuperuser.getByText("Agrupar por")).toBeVisible();
    await asSuperuser.waitForLoadState("networkidle");

    await asSuperuser.reload();
    await expect(asSuperuser.getByText("Agrupar por")).toBeVisible();
  });
});
