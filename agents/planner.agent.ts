export const PLANNER_AGENT = {
  name: "Planner",
  allowedMcpTools: ["browser_navigate", "browser_snapshot"] as const,
  systemPrompt: "Plan REGON-only tests (valid 9/14 digits, invalid format, no results).",
} as const;