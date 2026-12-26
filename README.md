# playwright-ts-entities-mcp-ui-tests (v1.0.0)

## Summary in English

Playwright + TypeScript E2E testing portfolio for the **GUS BIR REGON** search form, demonstrating how to cleanly separate **AI-assisted MCP accessibility-snapshot exploration** (*design-time*) from **deterministic, zero-LLM regression execution** (*runtime*).

---

## Przegląd i filozofia projektowania

Ten projekt wprowadza ścisłą granicę między eksploracją a wykonaniem testów.

- **Faza projektowania (*design-time*, `npm run spec:generate`):** Używa `@modelcontextprotocol/sdk` po `stdio` do połączenia z `@playwright/mcp@latest`, przechodzi do formularza wyszukiwania REGON, pobiera lekkie drzewo dostępności (`browser_snapshot`) i składa szkic testu przy użyciu typowanych kontraktów ról (`agents/*.agent.ts`).
- **Przegląd *human-in-the-loop*:** Szkice są zapisywane w `tests/generated/regon-search.draft.spec.ts` (ignorowane przez Git i Playwright), dzięki czemu niestabilne lub powiązane z sesją referencje nigdy nie zaśmiecają głównego zestawu testów. Zweryfikowane lokatory semantyczne i asercje są przenoszone ręcznie do `tests/regon-search.spec.ts`.
- **Faza wykonania (*runtime*, `npm test`):** Uruchamia wyłącznie deterministyczne testy Playwright przeciwko docelowemu portalowi z **zerową liczbą wywołań MCP lub LLM**, przewidywalnym czasem wykonania, zerowym zużyciem tokenów oraz pełnymi raportami HTML i śladami (*traces*) przy pierwszym błędzie.

---

## Zakres

- **Aplikacja docelowa:** `https://wyszukiwarkaregon.stat.gov.pl/appBIR/index.aspx`
- **Zakres funkcjonalny:** Wyłącznie wyszukiwanie po numerze REGON (np. `000000000`, poprawne przepływy 9/14-cyfrowe, sprawdzanie błędnego formatu). Wyszukiwanie po NIP, KRS lub nazwie firmy jest celowo poza zakresem.
- **Stos technologiczny:** Playwright (`@playwright/test`), TypeScript (`strict: true`), `@modelcontextprotocol/sdk`, `tsx`, Node.js ESM (`"type": "module"`).

---

## Szybki start i komendy CLI

### Jednorazowa konfiguracja (po sklonowaniu repozytorium)

```bash
npm install
npx playwright install chromium
```

### Codzienny przepływ pracy i prezentacja

```bash
# 1. Walidacja typów TypeScript i kontraktów agentów (bez generowania plików wyjściowych)
npm run agents:check

# 2. Eksploracja live DOM przez Playwright MCP i wygenerowanie szkicu testu
npm run spec:generate

# 3. Uruchomienie deterministycznych testów regresyjnych E2E (pomija tests/generated/)
npm test

# 4. Otwarcie interaktywnego raportu HTML (oraz Trace Viewer przy błędach)
npx playwright show-report
```

| Komenda | Rola | Co robi |
| --- | --- | --- |
| `npm run agents:check` | Wspólna bramka jakości (*quality gate*) | Uruchamia `tsc --noEmit` dla konfiguracji, kontraktów agentów, skryptów i testów. Brak wywołań LLM. |
| `npm run spec:generate` | Szkicowanie MCP (*design-time*) | Łączy się z `@playwright/mcp` po `stdio`, zapisuje `.mcp-artifacts/regon-snapshot.txt` i tworzy `tests/generated/regon-search.draft.spec.ts`. |
| `npm test` | Deterministyczne wykonanie (*runtime*) | Uruchamia `tests/regon-search.spec.ts` w *headless Chromium*; ignoruje katalog `tests/generated/`. |
| `npx playwright show-report` | Raportowanie | Serwuje raport HTML z `playwright-report/` wraz ze śladami (*traces*) zapisywanymi przy pierwszym błędzie. |

---

## Integracja CI — możliwe opcje

Ponieważ statyczna kontrola typów, eksploracja przez MCP oraz deterministyczne wykonywanie testów są rozdzielone, pipeline'y w GitHub Actions można podzielić na niezależne zadania (*jobs*) w zależności od szybkości, stabilności i dojrzałości zespołu.

### Opcja minimalna (2 *jobs* — zalecana baza)

Najlepsza dla projektów portfolio i małych zespołów. Zapewnia szybki i niezawodny przebieg każdego *Pull Requesta* (PR).

1. **`typecheck`:** Pobiera kod, konfiguruje Node.js, uruchamia `npm ci` oraz `npm run agents:check` (szybko zgłasza błędy w kilka sekund).
2. **`e2e-tests`:** Uruchamia się po zakończeniu `typecheck` (`needs: typecheck`). Instaluje Chromium (`npx playwright install --with-deps chromium`), uruchamia `npm test` i zapisuje `playwright-report/` oraz `test-results/` jako artefakty (`if: always()`).

*Uwaga: `spec:generate` jest celowo wykluczone z pipeline'ów PR, aby uniknąć niestabilności po stronie zewnętrznego portalu oraz zbędnego narzutu.*

### Opcja docelowa (3–4 *jobs* — zrównoważona konfiguracja zespołowa)

Dodaje silniejszą izolację oraz zaplanowane sprawdzanie zewnętrznego portalu GUS BIR.

1. **`static-checks`:** Uruchamia `npm run agents:check` (oraz lintowanie i formatowanie, gdy zostaną dodane).
2. **`e2e-chromium`:** Deterministyczne `npm test` na Chromium, wyzwalane na *Pull Requestach* oraz *pushach* do gałęzi `main`.
3. **`mcp-smoke-scheduled`:** Uruchamia `npm run spec:generate` według harmonogramu (**cron**, np. raz w tygodniu) lub ręcznie (`workflow_dispatch`). Zapisuje `.mcp-artifacts/regon-snapshot.txt` oraz `tests/generated/regon-search.draft.spec.ts` jako artefakty, aby wcześnie wykrywać zmiany w DOM bez blokowania PR-ów.
4. **`report-publish` (opcjonalnie):** Publikuje artefakt z raportem HTML lub dodaje podsumowanie w PR-ze.

---

## Mapa drogowa rozbudowy (warianty A, B, C)

### Wariant A: Jakość i utrzymywalność testów E2E
- A1 — Wzorzec *Page Object Model*
- A2 — Macierz przypadków brzegowych i stabilizacja pod ASP.NET WebForms
- A3 — Check-lista przeglądu *human-in-the-loop*
- A4 — Dojrzałe CI/CD i ADR

### Wariant B: Rzeczywista integracja AI / LLM (Planner i Generator)
- B1 — Domknięcie klienta MCP i higiena artefaktów
- B2 — Ograniczenie powierzchni narzędzi MCP (`--caps`)
- B3 — Realny krok Planner → Generator z wywołaniem LLM
- B4 — Bramka *human-in-the-loop* w *Pull Requeście* i ścieżka awaryjna CLI

### Wariant C: Playwright CLI i optymalizacja kosztów kontekstu
- C1 — Eksploracja z zapisem na dysk (`playwright-cli`)
- C2 — Filtrowanie i kompresja snapshotów
- C3 — Matryca decyzyjna w `README.md`
- C4 — Konsolidacja z jakością E2E i CI