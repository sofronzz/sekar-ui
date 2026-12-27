import { describe, it } from "vitest";
import {
  DataTable,
  type DataTableColumn,
} from "../../react/src/components/data-table/data-table";
import {
  expectNoA11yViolations,
  renderAndCheckA11y,
} from "./test-utils/a11y";

interface Row {
  id: string;
  name: string;
  age: number;
}

const rows: Row[] = [
  { id: "1", name: "Alice", age: 30 },
  { id: "2", name: "Bob", age: 25 },
];

const columns: DataTableColumn<Row>[] = [
  { key: "name", header: "Name", accessor: (row) => row.name, sticky: "left", width: 120 },
  { key: "age", header: "Age", accessor: (row) => row.age },
  { key: "actions", header: "Actions", width: 90, sticky: "right" },
];

describe("DataTable Phase 5 accessibility (axe)", () => {
  it("expanded rows, resize handles, sticky columns and visibility menu", async () => {
    const { a11y } = await renderAndCheckA11y(
      <DataTable
        columns={columns}
        data={rows}
        rowKey={(row) => row.id}
        caption="People"
        selectable
        resizableColumns
        columnVisibilityMenu
        multiSort
        renderExpandedRow={(row) => <p>Details for {row.name}</p>}
        defaultExpandedRowKeys={["1"]}
      />,
    );
    expectNoA11yViolations(a11y);
  });
});
