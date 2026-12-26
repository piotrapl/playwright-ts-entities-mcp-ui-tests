// To jest skrypt TypeScript - generuje szablon testu Playwright dla wyszukiwania REGON na podstawie danych wejściowych.
// W pliku generator.agent.ts jest funkcja renderRegonSpecTemplate - generuje ona szablon testu Playwright 
// dla wyszukiwania REGON na podstawie danych wejściowych.

// Skrypt generate-regon-spec.ts używa ww. funkcji renderRegonSpecTemplate 
// do generowania szablonu testu Playwright dla wyszukiwania REGON na podstawie danych wejściowych.
// import { Client } - importuje klasę Client z pakietu @modelcontextprotocol/sdk/client/index.js, 
// ta klasa umożliwia komunikację z agentem Generator w projekcie Playwright.

import fs from "node:fs/promises";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { renderRegonSpecTemplate } from "../agents/generator.agent.js";

const URL = "https://wyszukiwarkaregon.stat.gov.pl/appBIR/index.aspx";
const transport = new StdioClientTransport({
  command: "npx",
  args: ["-y", "@playwright/mcp@latest", "--headless"],
});
const client = new Client({ name: "regon-spec-generator", version: "1.0.0" });
// client - to jest klient MCP, który łączy się z transportem StdioClientTransport 
// i umożliwia komunikację z agentem Generator.

// ((snap as { content?: { type?: string; text?: string }[] }) - rzutuje snapshot na typ obiektu 
// z opcjonalną właściwością content czyli tablicą obiektów z opcjonalnymi właściwościami type i text.

// .filter((c) => c.type === "text" && c.text) - filtruje zawartość snapshotu, by uzyskać 
// tylko elementy typu "text" z niepustym tekstem.
// c - to jest element zawartości snapshotu, który jest obiektem z właściwościami type i text.
try {
  await client.connect(transport);
  await client.callTool({ name: "browser_navigate", arguments: { url: URL } });
  const snap = await client.callTool({ name: "browser_snapshot", arguments: {} });
  const text = ((snap as { content?: { type?: string; text?: string }[] }).content ?? [])
    .filter((c) => c.type === "text" && c.text)
    .map((c) => c.text!)
    .join("\n");

  const hints = text.split(/\r?\n/).filter((l) => /regon|szukaj|textbox|button/i.test(l)).slice(0, 8);
  await fs.mkdir(".mcp-artifacts", { recursive: true });
  await fs.writeFile(".mcp-artifacts/regon-snapshot.txt", text, "utf8");
  await fs.mkdir("tests/generated", { recursive: true });
  await fs.writeFile(
    "tests/generated/regon-search.draft.spec.ts",
    renderRegonSpecTemplate({
      specPath: "specs/regon-search.plan.md",
      outputTestPath: "tests/generated/regon-search.draft.spec.ts",
      sampleRegon: "000000000",
      snapshotHints: hints,
    }),
    "utf8",
  );
} finally {
  await client.close();
}

// client.close(); - zamyka połączenie klienta MCP z transportem StdioClientTransport, 
// i kończy komunikację z agentem Generator.
