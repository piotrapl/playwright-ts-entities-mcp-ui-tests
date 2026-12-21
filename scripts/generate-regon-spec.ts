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