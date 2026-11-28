import { expect, test } from "@playwright/test";

test("should show the app title when the home page is opened", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "to-buy" })).toBeVisible();
});
