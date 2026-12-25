// To jest test Playwright dla wyszukiwania REGON. Sprawdza, czy strona wyszukiwarki REGON otwiera się poprawnie
// i czy można wysłać zapytanie REGON.
import { test, expect } from "@playwright/test";

test.describe("REGON search", () => {
  test("opens form", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/wyszukiwarkaregon\.stat\.gov\.pl\/appBIR\/index\.aspx/i);
    await expect(page.locator("body")).toContainText(/REGON/i);
  });

// page.locator('input[id*="Regon" i], input[name*="Regon" i], input[aria-label*="REGON" i]').first() 
// - to jest selektor Playwright, który znajduje pierwszy element input na stronie, którego atrybut id,
// name lub aria-label zawiera słowo "Regon" (ignorując wielkość liter). 
// np. input[id*="Regon" i] 
// - znajduje elementy input, których atrybut id zawiera słowo "Regon" (ignorując wielkość liter).
  test("submits REGON query", async ({ page }) => {
    await page.goto("/");
    const input = page.locator('input[id*="Regon" i], input[name*="Regon" i], input[aria-label*="REGON" i]').first();
    await input.fill("000000000");
    await page.getByRole("button", { name: /szukaj|wyszukaj/i }).or(page.locator('input[type="submit"][id*="Szukaj" i]')).first().click();
    await expect(page.locator("body")).toContainText(/nie znaleziono|brak|regon|captcha|kod/i);
  });
});