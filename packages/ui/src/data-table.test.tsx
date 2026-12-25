import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  DataTable,
  type DataTableColumn,
  type DataTableFilter,
  type DataTableFilterValues,
  type DataTableSort,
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

const roleFilter: DataTableFilter<User> = {
  key: "role",
  label: "Role",
  options: ["Admin", "Member", "Viewer"],
};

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

  describe("controlled sorting", () => {
    it("reflects controlled sort state and emits the next sort without mutating it", async () => {
      const user = userEvent.setup();
      const onSortChange = vi.fn<(sort: DataTableSort | null) => void>();
      const ascending: DataTableSort = { key: "name", dir: "asc" };
      const { rerender } = render(
        <DataTable
          columns={columns}
          data={users}
          rowKey={(user) => user.id}
          sort={ascending}
          onSortChange={onSortChange}
        />,
      );

      const nameHeader = screen.getByRole("columnheader", { name: "Name" });
      expect(nameHeader).toHaveAttribute("aria-sort", "ascending");
      expect(firstColumnValues()).toEqual(["Alice", "Bob", "Charlie"]);

      await user.click(screen.getByRole("button", { name: "Name" }));
      expect(onSortChange).toHaveBeenLastCalledWith({ key: "name", dir: "desc" });
      // Controlled state is not mutated internally.
      expect(nameHeader).toHaveAttribute("aria-sort", "ascending");
      expect(firstColumnValues()).toEqual(["Alice", "Bob", "Charlie"]);

      rerender(
        <DataTable
          columns={columns}
          data={users}
          rowKey={(user) => user.id}
          sort={{ key: "name", dir: "desc" }}
          onSortChange={onSortChange}
        />,
      );
      expect(nameHeader).toHaveAttribute("aria-sort", "descending");
      expect(firstColumnValues()).toEqual(["Charlie", "Bob", "Alice"]);

      rerender(
        <DataTable
          columns={columns}
          data={users}
          rowKey={(user) => user.id}
          sort={null}
          onSortChange={onSortChange}
        />,
      );
      expect(nameHeader).toHaveAttribute("aria-sort", "none");
    });

    it("does not locally reorder supplied rows when manualSorting is enabled", async () => {
      const user = userEvent.setup();
      const onSortChange = vi.fn<(sort: DataTableSort | null) => void>();
      const serverRows = [charlie, alice, bob];

      render(
        <DataTable
          columns={columns}
          data={serverRows}
          rowKey={(user) => user.id}
          sort={{ key: "name", dir: "asc" }}
          onSortChange={onSortChange}
          manualSorting
        />,
      );

      expect(screen.getByRole("columnheader", { name: "Name" })).toHaveAttribute(
        "aria-sort",
        "ascending",
      );
      expect(firstColumnValues()).toEqual(["Charlie", "Alice", "Bob"]);

      await user.click(screen.getByRole("button", { name: "Name" }));
      expect(onSortChange).toHaveBeenLastCalledWith({ key: "name", dir: "desc" });
      expect(firstColumnValues()).toEqual(["Charlie", "Alice", "Bob"]);
    });
  });

  describe("controlled pagination", () => {
    it("reflects controlled page state and emits page changes without mutating state", async () => {
      const user = userEvent.setup();
      const onPageChange = vi.fn<(page: number) => void>();
      const { rerender } = render(
        <DataTable
          columns={columns}
          data={manyUsers}
          rowKey={(user) => user.id}
          page={2}
          pageSize={2}
          onPageChange={onPageChange}
        />,
      );

      expect(screen.getByText("Menampilkan 3–4 dari 5 data")).toBeInTheDocument();
      expect(firstColumnValues()).toEqual(["User 3", "User 4"]);

      await user.click(screen.getByRole("button", { name: "Halaman berikutnya" }));
      expect(onPageChange).toHaveBeenLastCalledWith(3);
      // Controlled page remains at 2 until the parent updates it.
      expect(screen.getByText("Menampilkan 3–4 dari 5 data")).toBeInTheDocument();

      rerender(
        <DataTable
          columns={columns}
          data={manyUsers}
          rowKey={(user) => user.id}
          page={3}
          pageSize={2}
          onPageChange={onPageChange}
        />,
      );
      expect(firstColumnValues()).toEqual(["User 5"]);
      expect(screen.getByText("Menampilkan 5–5 dari 5 data")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Halaman berikutnya" }),
      ).toBeDisabled();

      await user.click(screen.getByRole("button", { name: "Halaman sebelumnya" }));
      expect(onPageChange).toHaveBeenLastCalledWith(2);
    });

    it("clamps controlled page values to available boundaries", () => {
      const { rerender } = render(
        <DataTable
          columns={columns}
          data={manyUsers}
          rowKey={(user) => user.id}
          page={99}
          pageSize={2}
        />,
      );
      expect(screen.getByText("Menampilkan 5–5 dari 5 data")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "3" })).toHaveAttribute(
        "aria-current",
        "page",
      );

      rerender(
        <DataTable
          columns={columns}
          data={manyUsers}
          rowKey={(user) => user.id}
          page={0}
          pageSize={2}
        />,
      );
      expect(screen.getByText("Menampilkan 1–2 dari 5 data")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "1" })).toHaveAttribute(
        "aria-current",
        "page",
      );
    });

    it("emits page size changes and resets page predictably", async () => {
      const user = userEvent.setup();
      const onPageChange = vi.fn<(page: number) => void>();
      const onPageSizeChange = vi.fn<(pageSize: number) => void>();
      const { rerender } = render(
        <DataTable
          columns={columns}
          data={manyUsers}
          rowKey={(user) => user.id}
          page={2}
          pageSize={2}
          pageSizeOptions={[2, 5]}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />,
      );

      const trigger = screen.getByRole("combobox", {
        name: "Jumlah baris per halaman",
      });
      await user.click(trigger);
      const option = await screen.findByRole("option", { name: "5" });
      await user.click(option);

      expect(onPageSizeChange).toHaveBeenCalledWith(5);
      expect(onPageChange).toHaveBeenCalledWith(1);
      // Controlled values remain unchanged until the parent updates them.
      expect(screen.getByText("Menampilkan 3–4 dari 5 data")).toBeInTheDocument();

      rerender(
        <DataTable
          columns={columns}
          data={manyUsers}
          rowKey={(user) => user.id}
          page={1}
          pageSize={5}
          pageSizeOptions={[2, 5]}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />,
      );
      expect(screen.getByText("Menampilkan 1–5 dari 5 data")).toBeInTheDocument();
      expect(firstColumnValues()).toHaveLength(5);
    });

    it("does not slice server-paginated rows again and uses totalRows for page count", async () => {
      const user = userEvent.setup();
      const onPageChange = vi.fn<(page: number) => void>();
      const serverPageRows = [alice, bob];

      render(
        <DataTable
          columns={columns}
          data={serverPageRows}
          rowKey={(user) => user.id}
          page={2}
          pageSize={2}
          totalRows={5}
          manualPagination
          onPageChange={onPageChange}
        />,
      );

      expect(firstColumnValues()).toEqual(["Alice", "Bob"]);
      expect(screen.getByText("Menampilkan 3–4 dari 5 data")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "3" })).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Halaman berikutnya" }),
      ).toBeEnabled();

      await user.click(screen.getByRole("button", { name: "Halaman berikutnya" }));
      expect(onPageChange).toHaveBeenLastCalledWith(3);
    });

    it("handles empty and single-page results in server-side mode", () => {
      const { rerender } = render(
        <DataTable
          columns={columns}
          data={[]}
          rowKey={(user) => user.id}
          page={1}
          pageSize={10}
          totalRows={0}
          manualPagination
        />,
      );
      expect(screen.getByText("Tidak ada data")).toBeInTheDocument();
      expect(screen.getByText("0 data")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Halaman sebelumnya" }),
      ).toBeDisabled();
      expect(
        screen.getByRole("button", { name: "Halaman berikutnya" }),
      ).toBeDisabled();

      rerender(
        <DataTable
          columns={columns}
          data={users}
          rowKey={(user) => user.id}
          page={1}
          pageSize={10}
          totalRows={3}
          manualPagination
        />,
      );
      expect(firstColumnValues()).toEqual(["Alice", "Bob", "Charlie"]);
      expect(screen.getByText("Menampilkan 1–3 dari 3 data")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Halaman berikutnya" }),
      ).toBeDisabled();
    });

    it("keeps uncontrolled pagination working", async () => {
      const user = userEvent.setup();
      const onPageChange = vi.fn<(page: number) => void>();

      render(
        <DataTable
          columns={columns}
          data={manyUsers}
          rowKey={(user) => user.id}
          pageSize={2}
          onPageChange={onPageChange}
        />,
      );

      expect(screen.getByText("Menampilkan 1–2 dari 5 data")).toBeInTheDocument();
      expect(firstColumnValues()).toEqual(["User 1", "User 2"]);

      await user.click(screen.getByRole("button", { name: "2" }));
      expect(screen.getByText("Menampilkan 3–4 dari 5 data")).toBeInTheDocument();
      expect(firstColumnValues()).toEqual(["User 3", "User 4"]);
      expect(onPageChange).toHaveBeenLastCalledWith(2);
    });

    it("keeps row click and keyboard selection intact while paging", async () => {
      const user = userEvent.setup();
      const onRowClick = vi.fn();
      const onSelectionChange = vi.fn<(rows: User[]) => void>();

      render(
        <DataTable
          columns={columns}
          data={manyUsers}
          rowKey={(user) => user.id}
          pageSize={2}
          selectable
          onRowClick={onRowClick}
          onSelectionChange={onSelectionChange}
        />,
      );

      const selectAll = screen.getByRole("checkbox", {
        name: "Pilih semua baris di halaman ini",
      });
      await user.tab();
      expect(selectAll).toHaveFocus();
      await user.keyboard(" ");
      expect(onSelectionChange).toHaveBeenLastCalledWith([
        manyUsers[0],
        manyUsers[1],
      ]);
      expect(onRowClick).not.toHaveBeenCalled();

      await user.click(screen.getByRole("button", { name: "2" }));
      expect(screen.getByText("Menampilkan 3–4 dari 5 data")).toBeInTheDocument();
      expect(onRowClick).not.toHaveBeenCalled();

      const rowCheckbox = screen.getByRole("checkbox", {
        name: "Pilih baris: User 3",
      });
      rowCheckbox.focus();
      await user.keyboard(" ");
      expect(rowCheckbox).toBeChecked();
      expect(onRowClick).not.toHaveBeenCalled();
    });
  });

  describe("controlled search", () => {
    it("reflects the parent value, emits changes, and does not mutate controlled state", async () => {
      const user = userEvent.setup();
      const onSearchChange = vi.fn<(value: string) => void>();
      const { rerender } = render(
        <DataTable
          columns={columns}
          data={users}
          rowKey={(user) => user.id}
          searchable
          search="Ali"
          onSearchChange={onSearchChange}
        />,
      );
      const input = screen.getByRole("searchbox", { name: "Cari di tabel" });

      expect(input).toHaveValue("Ali");
      expect(firstColumnValues()).toEqual(["Alice"]);

      await user.type(input, "c");
      expect(onSearchChange).toHaveBeenLastCalledWith("Alic");
      // Controlled value stays unchanged until the parent rerenders.
      expect(input).toHaveValue("Ali");
      expect(firstColumnValues()).toEqual(["Alice"]);

      rerender(
        <DataTable
          columns={columns}
          data={users}
          rowKey={(user) => user.id}
          searchable
          search="Bob"
          onSearchChange={onSearchChange}
        />,
      );
      expect(input).toHaveValue("Bob");
      expect(firstColumnValues()).toEqual(["Bob"]);
    });

    it("keeps uncontrolled search working and resets via the reset button", async () => {
      const user = userEvent.setup();
      render(
        <DataTable
          columns={columns}
          data={users}
          rowKey={(user) => user.id}
          searchable
        />,
      );
      const input = screen.getByRole("searchbox", { name: "Cari di tabel" });

      await user.type(input, "Bob");
      expect(input).toHaveValue("Bob");
      expect(firstColumnValues()).toEqual(["Bob"]);

      await user.click(screen.getByRole("button", { name: "Reset filter" }));
      expect(input).toHaveValue("");
      expect(firstColumnValues()).toEqual(["Alice", "Bob", "Charlie"]);
    });
  });

  describe("controlled filters", () => {
    it("reflects parent filter values, emits changes, and does not mutate controlled state", async () => {
      const user = userEvent.setup();
      const onFilterChange = vi.fn<(values: DataTableFilterValues) => void>();
      const { rerender } = render(
        <DataTable
          columns={columns}
          data={users}
          rowKey={(user) => user.id}
          filters={[roleFilter]}
          filterValues={{ role: "Admin" }}
          onFilterChange={onFilterChange}
        />,
      );
      const trigger = screen.getByRole("combobox", { name: "Filter Role" });

      expect(trigger).toHaveTextContent("Admin");
      expect(firstColumnValues()).toEqual(["Alice"]);

      await user.click(trigger);
      await user.click(await screen.findByRole("option", { name: "Member" }));
      expect(onFilterChange).toHaveBeenLastCalledWith({ role: "Member" });
      // Controlled value stays Admin until the parent rerenders.
      expect(trigger).toHaveTextContent("Admin");
      expect(firstColumnValues()).toEqual(["Alice"]);

      await user.click(trigger);
      await user.click(await screen.findByRole("option", { name: "Semua Role" }));
      expect(onFilterChange).toHaveBeenLastCalledWith({});
      expect(trigger).toHaveTextContent("Admin");

      rerender(
        <DataTable
          columns={columns}
          data={users}
          rowKey={(user) => user.id}
          filters={[roleFilter]}
          filterValues={{ role: "Member" }}
          onFilterChange={onFilterChange}
        />,
      );
      expect(trigger).toHaveTextContent("Member");
      expect(firstColumnValues()).toEqual(["Bob"]);
    });

    it("keeps uncontrolled filters working", async () => {
      const user = userEvent.setup();
      const onFilterChange = vi.fn<(values: DataTableFilterValues) => void>();
      render(
        <DataTable
          columns={columns}
          data={users}
          rowKey={(user) => user.id}
          filters={[roleFilter]}
          onFilterChange={onFilterChange}
        />,
      );
      const trigger = screen.getByRole("combobox", { name: "Filter Role" });

      await user.click(trigger);
      await user.click(await screen.findByRole("option", { name: "Member" }));
      expect(firstColumnValues()).toEqual(["Bob"]);
      expect(trigger).toHaveTextContent("Member");
      expect(onFilterChange).toHaveBeenLastCalledWith({ role: "Member" });

      await user.click(trigger);
      await user.click(await screen.findByRole("option", { name: "Semua Role" }));
      expect(firstColumnValues()).toEqual(["Alice", "Bob", "Charlie"]);
      expect(onFilterChange).toHaveBeenLastCalledWith({});
    });
  });

  describe("manual filtering", () => {
    it("does not locally filter rows in manual mode while still emitting callbacks", async () => {
      const user = userEvent.setup();
      const onSearchChange = vi.fn<(value: string) => void>();
      const onFilterChange = vi.fn<(values: DataTableFilterValues) => void>();
      render(
        <DataTable
          columns={columns}
          data={users}
          rowKey={(user) => user.id}
          searchable
          filters={[roleFilter]}
          manualFiltering
          onSearchChange={onSearchChange}
          onFilterChange={onFilterChange}
        />,
      );

      const input = screen.getByRole("searchbox", { name: "Cari di tabel" });
      await user.type(input, "zzz");
      expect(input).toHaveValue("zzz");
      expect(onSearchChange).toHaveBeenLastCalledWith("zzz");
      expect(firstColumnValues()).toEqual(["Alice", "Bob", "Charlie"]);

      const trigger = screen.getByRole("combobox", { name: "Filter Role" });
      await user.click(trigger);
      await user.click(await screen.findByRole("option", { name: "Member" }));
      expect(onFilterChange).toHaveBeenLastCalledWith({ role: "Member" });
      expect(trigger).toHaveTextContent("Member");
      expect(firstColumnValues()).toEqual(["Alice", "Bob", "Charlie"]);
    });

    it("filters locally when manualFiltering is disabled", async () => {
      const user = userEvent.setup();
      render(
        <DataTable
          columns={columns}
          data={users}
          rowKey={(user) => user.id}
          searchable
          filters={[roleFilter]}
        />,
      );

      await user.type(
        screen.getByRole("searchbox", { name: "Cari di tabel" }),
        "Charlie",
      );
      expect(firstColumnValues()).toEqual(["Charlie"]);

      await user.click(screen.getByRole("button", { name: "Reset filter" }));
      const trigger = screen.getByRole("combobox", { name: "Filter Role" });
      await user.click(trigger);
      await user.click(await screen.findByRole("option", { name: "Member" }));
      expect(firstColumnValues()).toEqual(["Bob"]);
    });

    it("supports server-side manual filtering alongside manual pagination", async () => {
      const user = userEvent.setup();
      const onFilterChange = vi.fn<(values: DataTableFilterValues) => void>();
      const serverRows = [alice, bob];
      render(
        <DataTable
          columns={columns}
          data={serverRows}
          rowKey={(user) => user.id}
          filters={[roleFilter]}
          filterValues={{ role: "Admin" }}
          onFilterChange={onFilterChange}
          manualFiltering
          manualPagination
          page={2}
          pageSize={2}
          totalRows={7}
        />,
      );

      expect(firstColumnValues()).toEqual(["Alice", "Bob"]);
      expect(screen.getByText("Menampilkan 3–4 dari 7 data")).toBeInTheDocument();

      const trigger = screen.getByRole("combobox", { name: "Filter Role" });
      await user.click(trigger);
      await user.click(await screen.findByRole("option", { name: "Member" }));
      expect(onFilterChange).toHaveBeenLastCalledWith({ role: "Member" });
      expect(firstColumnValues()).toEqual(["Alice", "Bob"]);
      expect(screen.getByText("Menampilkan 3–4 dari 7 data")).toBeInTheDocument();
    });
  });

  describe("filter/search pagination coordination", () => {
    it("resets uncontrolled page when search changes", async () => {
      const user = userEvent.setup();
      render(
        <DataTable
          columns={columns}
          data={manyUsers}
          rowKey={(user) => user.id}
          pageSize={2}
          searchable
        />,
      );

      await user.click(screen.getByRole("button", { name: "2" }));
      expect(firstColumnValues()).toEqual(["User 3", "User 4"]);

      await user.type(
        screen.getByRole("searchbox", { name: "Cari di tabel" }),
        "User 5",
      );
      expect(firstColumnValues()).toEqual(["User 5"]);
      expect(screen.getByText("Menampilkan 1–1 dari 1 data")).toBeInTheDocument();
    });

    it("resets uncontrolled page when a filter changes", async () => {
      const user = userEvent.setup();
      render(
        <DataTable
          columns={columns}
          data={users}
          rowKey={(user) => user.id}
          pageSize={2}
          filters={[roleFilter]}
        />,
      );

      await user.click(screen.getByRole("button", { name: "2" }));
      expect(firstColumnValues()).toEqual(["Charlie"]);

      const trigger = screen.getByRole("combobox", { name: "Filter Role" });
      await user.click(trigger);
      await user.click(await screen.findByRole("option", { name: "Member" }));
      expect(firstColumnValues()).toEqual(["Bob"]);
      expect(screen.getByText("Menampilkan 1–1 dari 1 data")).toBeInTheDocument();
    });

    it("does not mutate controlled page or emit extra page callbacks when search changes", async () => {
      const user = userEvent.setup();
      const onSearchChange = vi.fn<(value: string) => void>();
      const onPageChange = vi.fn<(page: number) => void>();
      render(
        <DataTable
          columns={columns}
          data={users}
          rowKey={(user) => user.id}
          pageSize={2}
          page={2}
          searchable
          search=""
          onSearchChange={onSearchChange}
          onPageChange={onPageChange}
        />,
      );

      expect(screen.getByText("Menampilkan 3–3 dari 3 data")).toBeInTheDocument();
      await user.type(screen.getByRole("searchbox", { name: "Cari di tabel" }), "A");
      expect(onSearchChange).toHaveBeenLastCalledWith("A");
      expect(onPageChange).not.toHaveBeenCalled();
      expect(screen.getByText("Menampilkan 3–3 dari 3 data")).toBeInTheDocument();
    });

    it("does not mutate controlled page when a filter changes", async () => {
      const user = userEvent.setup();
      const onFilterChange = vi.fn<(values: DataTableFilterValues) => void>();
      const onPageChange = vi.fn<(page: number) => void>();
      render(
        <DataTable
          columns={columns}
          data={users}
          rowKey={(user) => user.id}
          pageSize={2}
          page={2}
          filters={[roleFilter]}
          filterValues={{}}
          onFilterChange={onFilterChange}
          onPageChange={onPageChange}
        />,
      );

      expect(screen.getByText("Menampilkan 3–3 dari 3 data")).toBeInTheDocument();
      const trigger = screen.getByRole("combobox", { name: "Filter Role" });
      await user.click(trigger);
      await user.click(await screen.findByRole("option", { name: "Member" }));
      expect(onFilterChange).toHaveBeenLastCalledWith({ role: "Member" });
      expect(onPageChange).not.toHaveBeenCalled();
      expect(screen.getByText("Menampilkan 3–3 dari 3 data")).toBeInTheDocument();
    });
  });
});
