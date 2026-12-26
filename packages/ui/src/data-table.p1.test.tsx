import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DataTable, type DataTableColumn } from "../../react/src/components/data-table/data-table";

interface User {
  id: string;
  name: string;
}

const columns: DataTableColumn<User>[] = [
  { key: "name", header: "Name", accessor: (user) => user.name },
];

const users: User[] = [
  { id: "1", name: "Alice" },
  { id: "2", name: "Bob" },
  { id: "3", name: "Charlie" },
];

describe("DataTable P1 fixes", () => {
  it("exposes caption and busy state for loading tables", () => {
    render(
      <DataTable
        columns={columns}
        data={users}
        rowKey={(user) => user.id}
        caption="Users table"
        loading
      />,
    );

    const table = screen.getByRole("table", { name: "Users table" });
    expect(table).toHaveAttribute("aria-busy", "true");
  });

  it("prunes selection when rows disappear from the data", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn<(rows: User[]) => void>();
    const { rerender } = render(
      <DataTable
        columns={columns}
        data={users}
        rowKey={(user) => user.id}
        selectable
        onSelectionChange={onSelectionChange}
      />,
    );

    await user.click(
      screen.getByRole("checkbox", { name: "Select all rows on this page" }),
    );
    expect(onSelectionChange).toHaveBeenLastCalledWith(users);

    rerender(
      <DataTable
        columns={columns}
        data={users.slice(0, 2)}
        rowKey={(user) => user.id}
        selectable
        onSelectionChange={onSelectionChange}
      />,
    );

    expect(onSelectionChange).toHaveBeenLastCalledWith(users.slice(0, 2));
  });

  it("applies controlled search even when the search field is hidden", () => {
    render(
      <DataTable
        columns={columns}
        data={users}
        rowKey={(user) => user.id}
        search="ali"
      />,
    );

    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.queryByText("Bob")).not.toBeInTheDocument();
  });
});
