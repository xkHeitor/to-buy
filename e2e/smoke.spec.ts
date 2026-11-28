import { expect, test } from "@playwright/test";

test("should create a list, category and item and mark it as purchased", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Experimentar demonstração" }).click();
  await expect(page).toHaveURL(/\/lists$/);

  await page.getByRole("button", { name: /Nova lista/ }).click();
  await page.getByRole("textbox", { name: "Nome da lista" }).fill("Lista de teste");
  await page.getByRole("button", { name: "Criar lista" }).click();
  await page.getByRole("link", { name: /Lista de teste/ }).click();

  await page.getByRole("textbox", { name: "Nome da categoria" }).fill("Padaria");
  await page.getByRole("button", { name: "Adicionar" }).click();
  await page.getByRole("textbox", { name: "Novo item em Padaria" }).fill("Café");
  await page.getByRole("button", { name: "+" }).last().click();

  const checkbox = page.getByRole("checkbox", { name: "Marcar Café como comprado" });
  await expect(checkbox).toBeVisible();
  await checkbox.check();
  await expect(checkbox).toBeChecked();
});
