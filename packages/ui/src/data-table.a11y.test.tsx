import { describe, it, vi } from "vitest";
import {
  DataTable,
  type DataTableColumn,
  type DataTableFilter,
} from "../../react/src/components/data-table/data-table";
import {
  expectNoA11yViolations,
  renderAndCheckA11y,
} from "./test-utils/a11y";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

const alice: User = {
  id: "1",
  name: "Alice",
  email: "alice@example.com",
  role: "Admin",
};
const bob: User = {
  id: "2",
  name: "Bob",
  email: "bob@example.com",
  role: "Member",
};
const charlie: User = {
  id: "3",
  name: "Charlie",
  email: "charlie@example.com",
  role: "Viewer",
};
const users: User[] = [alice, bob, charlie];

const manyUsers: User[] = Array.from({ length: 5 }, (_, index) => ({
  id: String(index + 1),
  name: `User ${index + 1}`,
  email: `user${index + 1}@example.com`,
  role: "Member",
}));

const columns: DataTableColumn<User>[] = [
  { key: "name", header: "Name", accessor: (user) => user.name },
  {
    key: "email",
    header: "Email",
    accessor: (user) => user.email,
    sortable: false,
  },
  { key: "role", header: "Role", accessor: (user) => user.role },
];

const nonSortableColumns: DataTableColumn<User>[] = columns.map((column) => ({
  ...column,
  sortable: false,
}));

const roleFilter: DataTableFilter<User> = {
  key: "role",
  label: "Role",
  options: ["Admin", "Member", "Viewer"],
};

describe("DataTable accessibility (axe)", () => {
  it("basic table", async () => {
    const { a11y } = await renderAndCheckA11y(
      <DataTable columns={columns} data={users} rowKey={(user) => user.id} />,
    );

    expectNoA11yViolations(a11y);
  });

  it("sortable headers", async () => {
    const { a11y } = await renderAndCheckA11y(
      <DataTable
        columns={columns}
        data={users}
        rowKey={(user) => user.id}
        defaultSort={{ key: "name", dir: "asc" }}
      />,
    );

    expectNoA11yViolations(a11y);
  });

  it("non-sortable headers", async () => {
    const { a11y } = await renderAndCheckA11y(
      <DataTable
        columns={nonSortableColumns}
        data={users}
        rowKey={(user) => user.id}
      />,
    );

    expectNoA11yViolations(a11y);
  });

  it("row selection", async () => {
    const { a11y } = await renderAndCheckA11y(
      <DataTable
        columns={columns}
        data={users}
        rowKey={(user) => user.id}
        selectable
        onSelectionChange={vi.fn()}
      />,
    );

    expectNoA11yViolations(a11y);
  });

  it("clickable rows", async () => {
    const { a11y } = await renderAndCheckA11y(
      <DataTable
        columns={columns}
        data={users}
        rowKey={(user) => user.id}
        onRowClick={vi.fn()}
      />,
    );

    expectNoA11yViolations(a11y);
  });

  it("search and filters", async () => {
    const { a11y } = await renderAndCheckA11y(
      <DataTable
        columns={columns}
        data={users}
        rowKey={(user) => user.id}
        searchable
        filters={[roleFilter]}
      />,
    );

    expectNoA11yViolations(a11y);
  });

  it("pagination", async () => {
    const { a11y } = await renderAndCheckA11y(
      <DataTable
        columns={columns}
        data={manyUsers}
        rowKey={(user) => user.id}
        pageSize={2}
        pageSizeOptions={[2, 5]}
      />,
    );

    expectNoA11yViolations(a11y);
  });

  it("loading state", async () => {
    const { a11y } = await renderAndCheckA11y(
      <DataTable
        columns={columns}
        data={users}
        rowKey={(user) => user.id}
        loading
        loadingRows={2}
      />,
    );

    expectNoA11yViolations(a11y);
  });

  it("empty state", async () => {
    const { a11y } = await renderAndCheckA11y(
      <DataTable
        columns={columns}
        data={[]}
        rowKey={(user) => user.id}
        emptyState={<p>No records yet</p>}
      />,
    );

    expectNoA11yViolations(a11y);
  });

  it("controlled/server-side filtering, sorting, and pagination", async () => {
    const { a11y } = await renderAndCheckA11y(
      <DataTable
        columns={columns}
        data={manyUsers.slice(0, 2)}
        rowKey={(user) => user.id}
        searchable
        search="user"
        onSearchChange={vi.fn()}
        filters={[roleFilter]}
        filterValues={{ role: "Member" }}
        onFilterChange={vi.fn()}
        manualFiltering
        sort={{ key: "name", dir: "asc" }}
        onSortChange={vi.fn()}
        manualSorting
        page={2}
        pageSize={2}
        onPageChange={vi.fn()}
        onPageSizeChange={vi.fn()}
        totalRows={7}
        manualPagination
      />,
    );

    expectNoA11yViolations(a11y);
  });
});
