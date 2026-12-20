export function renderRegonSpecTemplate(sampleRegon: string, hints: string[] = []): string {
  const comments = hints.map((h) => `// ${h}`).join("\n");
  return `import { test, expect } from "@playwright/test";
${comments}
test("REGON search draft", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/regon/i).first().fill("${sampleRegon}");
  await page.getByRole("button", { name: /szukaj/i }).first().click();
  await expect(page.locator("body")).toContainText(/regon|wynik|brak|captcha|kod/i);
});
`;
}