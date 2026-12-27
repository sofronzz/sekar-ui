import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { gotoFixture } from "./helpers";

const scenarios = [
  "data-table-basic",
  "data-table-sortable",
  "data-table-selectable",
  "data-table-search-filter",
  "data-table-empty",
  "data-table-loading",
  "data-table-full",
  "file-upload",
  "tabs",
  "navigation",
  "components",
  "phase7",
] as const;

for (const scenario of scenarios) {
  test(`axe accessibility: ${scenario}`, async ({ page }) => {
    await gotoFixture(page, scenario);

    const results = await new AxeBuilder({ page }).analyze();
    const violations = results.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      help: violation.help,
      nodes: violation.nodes.map((node) => ({
        target: node.target.join(" "),
        summary: node.failureSummary,
      })),
    }));

    expect(
      violations,
      JSON.stringify(violations, null, 2),
    ).toEqual([]);
  });
}
