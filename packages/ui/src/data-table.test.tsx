import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  DataTable,
  type DataTableColumn,
} from "../../react/src/components/data-table/data-table";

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

function getRowByText(text: string): HTMLTableRowElement {
  const row = screen.getByText(text).closest("tr");
  if (!(row instanceof HTMLTableRowElement)) {
    throw new Error(`Row containing "${text}" not found`);
  }
  return row;
}

function firstColumnValues(): string[] {
  return screen
    .getAllByRole("row")
    .slice(1)
    .map((row) => {
      const cells = within(row).getAllByRole("cell");
      return cells[0]?.textContent?.trim() ?? "";
    });
}

describe("DataTable", () => {
  describe("table semantics", () => {
    it("renders a native table with scoped column headers and associated cells", () => {
      render(<DataTable columns={columns} data={users} rowKey={(user) => user.id} />);

      expect(screen.getByRole("table")).toBeInTheDocument();

      const headers = screen.getAllByRole("columnheader");
      expect(headers).toHaveLength(3);
      for (const header of headers) {
        expect(header).toHaveAttribute("scope", "col");
      }

      expect(screen.getAllByRole("row")).toHaveLength(4);
      expect(screen.getAllByRole("cell")).toHaveLength(9);
      expect(
        screen.getByRole("columnheader", { name: "Name" }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("columnheader", { name: "Email" }),
      ).toBeInTheDocument();
    });
  });

  describe("sorting", () => {
    it("exposes sortable headers as buttons and toggles sorting via Enter and Space", async () => {
      const user = userEvent.setup();
      render(<DataTable columns={columns} data={users} rowKey={(user) => user.id} />);

      const nameHeader = screen.getByRole("columnheader", { name: "Name" });
      const emailHeader = screen.getByRole("columnheader", { name: "Email" });
      const nameButton = screen.getByRole("button", { name: "Name" });

      expect(nameHeader).toHaveAttribute("aria-sort", "none");
      expect(emailHeader).not.toHaveAttribute("aria-sort");
      expect(screen.queryByRole("button", { name: "Email" })).toBeNull();
      expect(firstColumnValues()).toEqual(["Alice", "Bob", "Charlie"]);

      await user.tab();
      expect(nameButton).toHaveFocus();
      expect(nameButton).toHaveClass("focus-visible:ring-2");
      expect(nameButton).toHaveClass("focus-visible:ring-accent-strong");
      expect(nameButton).toHaveClass("focus-visible:ring-offset-2");
      expect(nameButton).toHaveClass("focus-visible:ring-offset-surface");

      await user.keyboard("{Enter}");
      expect(nameHeader).toHaveAttribute("aria-sort", "ascending");

      await user.keyboard(" ");
      expect(nameHeader).toHaveAttribute("aria-sort", "descending");
      expect(firstColumnValues()).toEqual(["Charlie", "Bob", "Alice"]);

      await user.keyboard(" ");
      expect(nameHeader).toHaveAttribute("aria-sort", "none");
      expect(firstColumnValues()).toEqual(["Alice", "Bob", "Charlie"]);
    });
  });

  describe("clickable rows", () => {
    it("activates clickable rows with mouse, Enter, and Space", async () => {
      const user = userEvent.setup();
      const onRowClick = vi.fn<(row: User) => void>();
      render(
        <DataTable
          columns={columns}
          data={users}
          rowKey={(user) => user.id}
          onRowClick={onRowClick}
        />,
      );

      await user.click(screen.getByText("Bob"));
      expect(onRowClick).toHaveBeenCalledTimes(1);
      expect(onRowClick).toHaveBeenLastCalledWith(bob);

      const aliceRow = getRowByText("Alice");
      aliceRow.focus();
      await user.keyboard("{Enter}");
      expect(onRowClick).toHaveBeenCalledTimes(2);
      expect(onRowClick).toHaveBeenLastCalledWith(alice);

      aliceRow.focus();
      await user.keyboard(" ");
      expect(onRowClick).toHaveBeenCalledTimes(3);
      expect(onRowClick).toHaveBeenLastCalledWith(alice);
    });

    it("makes clickable rows keyboard-focusable with the focus-visible ring", async () => {
      const user = userEvent.setup();
      render(
        <DataTable
          columns={columns}
          data={users}
          rowKey={(user) => user.id}
          onRowClick={vi.fn()}
        />,
      );
      const aliceRow = getRowByText("Alice");

      expect(aliceRow).toHaveAttribute("tabindex", "0");

      await user.tab();
      await user.tab();
      await user.tab();

      expect(aliceRow).toHaveFocus();
      expect(aliceRow).toHaveClass("focus-visible:ring-2");
      expect(aliceRow).toHaveClass("focus-visible:ring-accent-strong");
      expect(aliceRow).toHaveClass("focus-visible:ring-offset-2");
      expect(aliceRow).toHaveClass("focus-visible:ring-offset-surface");
    });

    it("does not make rows focusable without onRowClick", async () => {
      const user = userEvent.setup();
      render(
        <DataTable
          columns={columns}
          data={users}
          rowKey={(user) => user.id}
        />,
      );
      const aliceRow = getRowByText("Alice");

      expect(aliceRow).not.toHaveAttribute("tabindex");

      for (let index = 0; index < 4; index += 1) {
        await user.tab();
        expect(aliceRow).not.toHaveFocus();
      }
    });

    it("does not activate the row when interacting with nested controls", async () => {
      const user = userEvent.setup();
      const onRowClick = vi.fn();
      const onEditClick = vi.fn();
      const nestedColumns: DataTableColumn<User>[] = [
        ...columns,
        {
          key: "actions",
          header: "Actions",
          sortable: false,
          render: (user) => (
            <button type="button" onClick={onEditClick}>
              Edit {user.name}
            </button>
          ),
        },
      ];
      render(
        <DataTable
          columns={nestedColumns}
          data={users}
          rowKey={(user) => user.id}
          onRowClick={onRowClick}
        />,
      );
      const editAlice = screen.getByRole("button", { name: "Edit Alice" });

      await user.click(editAlice);
      expect(onEditClick).toHaveBeenCalledTimes(1);
      expect(onRowClick).not.toHaveBeenCalled();

      editAlice.focus();
      await user.keyboard("{Enter}");
      expect(onEditClick).toHaveBeenCalledTimes(2);
      expect(onRowClick).not.toHaveBeenCalled();
    });
  });

  describe("selection", () => {
    it("supports keyboard selection with row-specific accessible names", async () => {
      const user = userEvent.setup();
      const onRowClick = vi.fn();
      const onSelectionChange = vi.fn<(rows: User[]) => void>();
      render(
        <DataTable
          columns={columns}
          data={users}
          rowKey={(user) => user.id}
          selectable
          onRowClick={onRowClick}
          onSelectionChange={onSelectionChange}
        />,
      );

      const selectAll = screen.getByRole("checkbox", {
        name: "Pilih semua baris di halaman ini",
      });
      const aliceCheckbox = screen.getByRole("checkbox", {
        name: "Pilih baris: Alice",
      });
      expect(
        screen.getByRole("checkbox", { name: "Pilih baris: Bob" }),
      ).toBeInTheDocument();

      await user.tab();
      expect(selectAll).toHaveFocus();
      await user.keyboard(" ");

      expect(selectAll).toBeChecked();
      expect(aliceCheckbox).toBeChecked();
      expect(onSelectionChange).toHaveBeenLastCalledWith(users);
      expect(onRowClick).not.toHaveBeenCalled();

      await user.keyboard(" ");
      expect(aliceCheckbox).not.toBeChecked();

      aliceCheckbox.focus();
      await user.keyboard(" ");
      expect(aliceCheckbox).toBeChecked();
      expect(selectAll).toHaveAttribute("aria-checked", "mixed");
      expect(onSelectionChange).toHaveBeenLastCalledWith([alice]);
      expect(onRowClick).not.toHaveBeenCalled();

      await user.click(aliceCheckbox);
      expect(onRowClick).not.toHaveBeenCalled();
    });
  });
});
