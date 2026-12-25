// To interfejs GeneratorInput - def. strukturę danych wejściowych dla agenta Generator.
// snapshotHints?: string[] - opcjonalna tablica stringów ze wskazówkami ze snapshotu - te wskazówki mogą 
// być użyte w generowanym teście.
// Snapshot to zapis stanu strony internetowej w danym momencie - snapshot może być użyty do porównania 
// z przyszłymi stanami strony.
export interface GeneratorInput {
  specPath: string;
  outputTestPath: string;
  sampleRegon: string;
  snapshotHints?: string[];
}

// GENERATOR_AGENT to jest obiekt konfiguracyjny agenta Generator, który zawiera nazwę agenta,
// ścieżkę do specyfikacji wejściowej i prompt systemowy dla agenta.
// .join(" ") oznacza, że prompt systemowy jest tworzony przez połączenie kilku stringów w jeden ciąg znaków.
// poszczególne stringi są oddzielone spacją (parametr: " ").
export const GENERATOR_AGENT = {
  name: "Generator",
  inputSpec: "specs/regon-search.plan.md",
  systemPrompt: [
    "Jesteś agentem Generator w projekcie Playwright.",
    "Na podstawie planu testów i snapshotów MCP wygeneruj deterministyczny plik *.spec.ts.",
    "Używaj lokatorów semantycznych (getByLabel, getByRole, getByText) i czytelnych asercji.",
  ].join(" "),
} as const;

// renderRegonSpecTemplate - to funkcja generująca szablon testu Playwright dla wyszukiwania REGON
// na podstawie danych wejściowych. Przyjmuje obiekt GeneratorInput zawierajacy
// ścieżkę do specyfikacji, ścieżkę do pliku wyjściowego, przykładowy numer REGON oraz opcjonalne wskazówki z snapshotu.
// Funkcja zwraca ciąg znaków reprezentujący wygenerowany kod testu Playwright.
export function renderRegonSpecTemplate(input: GeneratorInput): string {
  const hintsComment =
    input.snapshotHints && input.snapshotHints.length > 0
      ? input.snapshotHints.map((h) => `// MCP hint: ${h}`).join("\n")
      : "// MCP hint: brak przechwyconych elementów z bieżącego snapshotu";

// Po return: szablon testu Playwright dla wyszukiwania REGON.
// może być pkt-em wyjścia do tworzenia własnych testów.
  return `import { test, expect } from "@playwright/test";

// Wygenerowano z MCP na podstawie: ${input.specPath} -> ${input.outputTestPath}
${hintsComment}

test("wyszukiwanie po numerze REGON (szkic z MCP)", async ({ page }) => {
  await page.goto("/");
  const regonInput = page.getByLabel(/regon/i).first();
  await regonInput.fill("${input.sampleRegon}");
  await page.getByRole("button", { name: /szukaj/i }).first().click();
  await expect(page.locator("body")).toContainText(/regon|wynik|brak|captcha|kod/i);
});
`;
}

// To jest szablon testu Playwright dla wyszukiwania REGON. 
// Można go użyć jako punkt wyjścia do tworzenia własnych testów.
/*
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
*/