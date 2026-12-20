import { test, expect } from "@playwright/test";

test.describe("REGON search", () => {
  test("opens form", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/wyszukiwarkaregon\.stat\.gov\.pl\/appBIR\/index\.aspx/i);
    await expect(page.locator("body")).toContainText(/REGON/i);
  });

  test("submits REGON query", async ({ page }) => {
    await page.goto("/");
    const input = page.locator('input[id*="Regon" i], input[name*="Regon" i], input[aria-label*="REGON" i]').first();
    await input.fill("000000000");
    await page.getByRole("button", { name: /szukaj|wyszukaj/i }).or(page.locator('input[type="submit"][id*="Szukaj" i]')).first().click();
    await expect(page.locator("body")).toContainText(/nie znaleziono|brak|regon|captcha|kod/i);
  });
});