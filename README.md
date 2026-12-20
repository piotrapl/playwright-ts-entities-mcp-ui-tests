# playwright-ts-entities-mcp-ui-tests (v1.0.0)

Playwright + TypeScript E2E dla wyszukiwania REGON w GUS BIR ze szkicowaniem z migawki MCP.

- `npm run agents:check` — kontrola typów (`tsc --noEmit`)
- `npm run spec:generate` — migawka MCP do szkicu specyfikacji
- `npm test` — deterministyczne uruchomienie E2E (pomija `tests/generated/`)