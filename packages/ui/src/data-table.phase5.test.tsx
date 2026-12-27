import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  DataTable,
  type DataTableColumn,
  type DataTableSort,
} from "../../react/src/components/data-table/data-table";

interface Person {
  id: string;
  name: string;
  age: number;
  role: string;
}

const people: Person[] = [
  { id: "1", name: "Ani", age: 30, role: "Admin" },
  { id: "2", name: "Budi", age: 25, role: "User" },
  { id: "3", name: "Citra", age: 30, role: "Editor" },
];

const columns: DataTableColumn<Person>[] = [
  { key: "name", header: "Name", accessor: (person) => person.name },
  { key: "age", header: "Age", accessor: (person) => person.age },
  { key: "role", header: "Role", accessor: (person) => person.role },
];

function rowTexts(): string[] {
  return screen
    .getAllByRole("row")
    .slice(1)
    .map((row) => row.textContent ?? "");
}

function headerTexts(): string[] {
  return screen
    .getAllByRole("columnheader")
    .map((header) => header.textContent?.replace(/[↕▲▼\d]/g, "").trim() ?? "");
}

describe("DataTable multi-sort", () => {
  it("applies defaultSorts in order and marks the primary column", () => {
    render(
      <DataTable
        columns={columns}
        data={people}
        rowKey={(person) => person.id}
        defaultSorts={[
          { key: "age", dir: "desc" },
          { key: "name", dir: "asc" },
        ]}
      />,
    );
    expect(rowTexts().map((text) => text.slice(0, 5))).toEqual([
      // Ani(30), Citra(30), Budi(25) — age desc then name asc
      "Ani30",
      "Citra",
      "Budi2",
    ]);
    const headers = screen.getAllByRole("columnheader");
    const ageHeader = headers[1]!;
    const nameHeader = headers[0]!;
    expect(ageHeader).toHaveAttribute("aria-sort", "descending");
    expect(nameHeader).not.toHaveAttribute("aria-sort");
  });

  it("adds and toggles secondary sorts with shift-click when multiSort is on", async () => {
    const user = userEvent.setup();
    const onSortsChange = vi.fn<(sorts: DataTableSort[]) => void>();
    render(
      <DataTable
        columns={columns}
        data={people}
        rowKey={(person) => person.id}
        multiSort
        onSortsChange={onSortsChange}
      />,
    );

    const nameButton = screen.getByRole("button", { name: /Name/ });
    const ageButton = screen.getByRole("button", { name: /Age/ });

    await user.click(nameButton);
    expect(onSortsChange).toHaveBeenLastCalledWith([{ key: "name", dir: "asc" }]);

    fireEvent.click(ageButton, { shiftKey: true });
    expect(onSortsChange).toHaveBeenLastCalledWith([
      { key: "name", dir: "asc" },
      { key: "age", dir: "asc" },
    ]);

    // Clicking a column that is not sorted replaces the sort list.
    fireEvent.click(screen.getByRole("button", { name: /Role/ }));
    expect(onSortsChange).toHaveBeenLastCalledWith([{ key: "role", dir: "asc" }]);
  });

  it("supports controlled sorts without mutating and does not sort locally in manualSorting", async () => {
    const user = userEvent.setup();
    const onSortsChange = vi.fn<(sorts: DataTableSort[]) => void>();
    const { rerender } = render(
      <DataTable
        columns={columns}
        data={people}
        rowKey={(person) => person.id}
        sorts={[{ key: "age", dir: "desc" }]}
        onSortsChange={onSortsChange}
        manualSorting
      />,
    );

    expect(rowTexts()).toEqual([
      "Ani30Admin",
      "Budi25User",
      "Citra30Editor",
    ]);

    await user.click(screen.getByRole("button", { name: /Age/ }));
    expect(onSortsChange).toHaveBeenLastCalledWith([]);
    expect(rowTexts()).toEqual([
      "Ani30Admin",
      "Budi25User",
      "Citra30Editor",
    ]);

    rerender(
      <DataTable
        columns={columns}
        data={people}
        rowKey={(person) => person.id}
        sorts={[{ key: "age", dir: "asc" }]}
        onSortsChange={onSortsChange}
        manualSorting
      />,
    );
    // manualSorting keeps supplied row order even with a different sort
    expect(rowTexts()).toEqual([
      "Ani30Admin",
      "Budi25User",
      "Citra30Editor",
    ]);
  });
});

describe("DataTable column visibility", () => {
  it("hides columns from defaultColumnVisibility", () => {
    render(
      <DataTable
        columns={columns}
        data={people}
        rowKey={(person) => person.id}
        defaultColumnVisibility={{ age: false }}
      />,
    );
    expect(headerTexts()).toEqual(["Name", "Role"]);
    expect(screen.queryByText("30")).not.toBeInTheDocument();
  });

  it("supports controlled visibility and emits changes from the menu", async () => {
    const user = userEvent.setup();
    const onColumnVisibilityChange = vi.fn();
    const { rerender } = render(
      <DataTable
        columns={columns}
        data={people}
        rowKey={(person) => person.id}
        columnVisibility={{ age: false }}
        onColumnVisibilityChange={onColumnVisibilityChange}
        columnVisibilityMenu
      />,
    );
    expect(headerTexts()).toEqual(["Name", "Role"]);

    await user.click(screen.getByRole("button", { name: "Columns" }));
    const ageItem = await screen.findByRole("menuitemcheckbox", { name: "Age" });
    expect(ageItem).toHaveAttribute("aria-checked", "false");
    await user.click(ageItem);
    expect(onColumnVisibilityChange).toHaveBeenLastCalledWith({ age: true });
    await user.keyboard("{Escape}");

    rerender(
      <DataTable
        columns={columns}
        data={people}
        rowKey={(person) => person.id}
        columnVisibility={{ age: true }}
        onColumnVisibilityChange={onColumnVisibilityChange}
        columnVisibilityMenu
      />,
    );
    expect(headerTexts()).toEqual(["Name", "Age", "Role"]);
  });

  it("toggles visibility in uncontrolled mode from the menu", async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={columns}
        data={people}
        rowKey={(person) => person.id}
        columnVisibilityMenu
      />,
    );
    await user.click(screen.getByRole("button", { name: "Columns" }));
    const ageItem = await screen.findByRole("menuitemcheckbox", { name: "Age" });
    await user.click(ageItem);
    await user.keyboard("{Escape}");
    expect(headerTexts()).toEqual(["Name", "Role"]);
  });
});

describe("DataTable column ordering", () => {
  it("orders columns from defaultColumnOrder", () => {
    render(
      <DataTable
        columns={columns}
        data={people}
        rowKey={(person) => person.id}
        defaultColumnOrder={["role", "name"]}
      />,
    );
    expect(headerTexts()).toEqual(["Role", "Name", "Age"]);
    expect(rowTexts()[0]).toBe("AdminAni30");
  });

  it("reorders with Alt+Arrow keys when reorderableColumns is enabled", () => {
    const onColumnOrderChange = vi.fn<(order: string[]) => void>();
    render(
      <DataTable
        columns={columns}
        data={people}
        rowKey={(person) => person.id}
        reorderableColumns
        onColumnOrderChange={onColumnOrderChange}
      />,
    );
    const nameButton = screen.getByRole("button", { name: /Name/ });
    fireEvent.keyDown(nameButton, { key: "ArrowRight", altKey: true });
    expect(onColumnOrderChange).toHaveBeenLastCalledWith(["age", "name", "role"]);
    expect(headerTexts()).toEqual(["Age", "Name", "Role"]);
  });

  it("supports controlled columnOrder", () => {
    const { rerender } = render(
      <DataTable
        columns={columns}
        data={people}
        rowKey={(person) => person.id}
        columnOrder={["name", "age", "role"]}
      />,
    );
    expect(headerTexts()).toEqual(["Name", "Age", "Role"]);
    rerender(
      <DataTable
        columns={columns}
        data={people}
        rowKey={(person) => person.id}
        columnOrder={["role", "age", "name"]}
      />,
    );
    expect(headerTexts()).toEqual(["Role", "Age", "Name"]);
  });
});

describe("DataTable column resizing", () => {
  it("resizes with keyboard and emits widths", () => {
    const onColumnWidthsChange = vi.fn<(widths: Record<string, number>) => void>();
    render(
      <DataTable
        columns={columns}
        data={people}
        rowKey={(person) => person.id}
        resizableColumns
        onColumnWidthsChange={onColumnWidthsChange}
      />,
    );
    const handle = screen.getByRole("separator", { name: "Resize Name" });
    const header = handle.closest("th");

    fireEvent.keyDown(handle, { key: "ArrowRight" });
    expect(onColumnWidthsChange).toHaveBeenLastCalledWith({ name: 166 });
    expect(header).toHaveStyle({ width: "166px" });

    fireEvent.keyDown(handle, { key: "ArrowLeft" });
    expect(onColumnWidthsChange).toHaveBeenLastCalledWith({ name: 150 });
  });

  it("respects controlled columnWidths and per-column resizable=false", async () => {
    const user = userEvent.setup();
    const onColumnWidthsChange = vi.fn();
    const columnsWithSticky: DataTableColumn<Person>[] = [
      { ...columns[0]!, width: 100, resizable: false },
      { ...columns[1]!, width: 120 },
    ];
    const { container } = render(
      <DataTable
        columns={columnsWithSticky}
        data={people}
        rowKey={(person) => person.id}
        resizableColumns
        columnWidths={{ age: 200 }}
        onColumnWidthsChange={onColumnWidthsChange}
      />,
    );
    expect(screen.queryByRole("separator", { name: "Resize Name" })).toBeNull();
    const ageHandle = screen.getByRole("separator", { name: "Resize Age" });
    await user.click(screen.getByRole("button", { name: /Age/ }));
    fireEvent.keyDown(ageHandle, { key: "ArrowRight" });
    expect(onColumnWidthsChange).toHaveBeenLastCalledWith({ age: 216 });
    const headers = container.querySelectorAll("th");
    expect(headers[0]).toHaveStyle({ width: "100px" });
    expect(headers[1]).toHaveStyle({ width: "200px" });
  });
});

describe("DataTable row expansion", () => {
  it("expands and collapses rows with aria-expanded/aria-controls", async () => {
    const user = userEvent.setup();
    const onExpandedRowChange = vi.fn<(keys: string[]) => void>();
    render(
      <DataTable
        columns={columns}
        data={people}
        rowKey={(person) => person.id}
        renderExpandedRow={(person) => <p>Details for {person.name}</p>}
        onExpandedRowChange={onExpandedRowChange}
      />,
    );

    const expand = screen.getByRole("button", { name: "Expand row: Ani" });
    expect(expand).toHaveAttribute("aria-expanded", "false");
    const panelId = expand.getAttribute("aria-controls");
    expect(panelId).toBeTruthy();

    await user.click(expand);
    expect(expand).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Details for Ani")).toBeInTheDocument();
    expect(document.getElementById(panelId!)).toHaveAttribute(
      "data-slot",
      "data-table-expanded-row",
    );
    expect(onExpandedRowChange).toHaveBeenLastCalledWith(["1"]);

    await user.click(screen.getByRole("button", { name: "Collapse row: Ani" }));
    expect(screen.queryByText("Details for Ani")).not.toBeInTheDocument();
    expect(onExpandedRowChange).toHaveBeenLastCalledWith([]);
  });

  it("supports controlled expandedRowKeys", () => {
    const onExpandedRowChange = vi.fn();
    render(
      <DataTable
        columns={columns}
        data={people}
        rowKey={(person) => person.id}
        renderExpandedRow={(person) => <p>Details for {person.name}</p>}
        expandedRowKeys={["2"]}
        onExpandedRowChange={onExpandedRowChange}
      />,
    );
    expect(screen.getByText("Details for Budi")).toBeInTheDocument();
    expect(screen.queryByText("Details for Ani")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Expand row: Ani" }));
    expect(onExpandedRowChange).toHaveBeenLastCalledWith(["2", "1"]);
    // Controlled: still only Budi expanded until parent updates
    expect(screen.queryByText("Details for Ani")).not.toBeInTheDocument();
  });
});

describe("DataTable sticky columns", () => {
  it("computes sticky offsets for left and right columns", () => {
    const stickyColumns: DataTableColumn<Person>[] = [
      { ...columns[0]!, width: 100, sticky: "left" },
      { ...columns[1]!, width: 120, sticky: "left" },
      { ...columns[2]!, width: 80, sticky: "right" },
    ];
    render(
      <DataTable
        columns={stickyColumns}
        data={people}
        rowKey={(person) => person.id}
      />,
    );
    const headers = screen.getAllByRole("columnheader");
    expect(headers[0]).toHaveStyle({ position: "sticky", left: "0px", width: "100px" });
    expect(headers[1]).toHaveStyle({ position: "sticky", left: "100px", width: "120px" });
    expect(headers[2]).toHaveStyle({ position: "sticky", right: "0px", width: "80px" });

    const firstRowCells = screen.getAllByRole("row")[1]!.querySelectorAll("td");
    expect(firstRowCells[0]).toHaveStyle({ position: "sticky", left: "0px" });
    expect(firstRowCells[1]).toHaveStyle({ position: "sticky", left: "100px" });
    expect(firstRowCells[2]).toHaveStyle({ position: "sticky", right: "0px" });
  });
});

describe("DataTable virtualization", () => {
  const many = Array.from({ length: 50 }, (_, index) => ({
    id: String(index),
    name: `item-${String(index).padStart(2, "0")}`,
    age: index,
    role: "x",
  }));

  it("renders only the visible window and updates on scroll", () => {
    const { container } = render(
      <DataTable
        columns={columns}
        data={many}
        rowKey={(person) => person.id}
        virtualized
        maxHeight={120}
        rowHeight={20}
        overscan={0}
      />,
    );

    expect(screen.getByText("item-00")).toBeInTheDocument();
    expect(screen.getByText("item-05")).toBeInTheDocument();
    expect(screen.queryByText("item-06")).not.toBeInTheDocument();

    const scroller = container.querySelector("table")?.parentElement;
    if (!scroller) throw new Error("scroll container missing");
    scroller.scrollTop = 200;
    fireEvent.scroll(scroller);

    expect(screen.queryByText("item-00")).not.toBeInTheDocument();
    expect(screen.queryByText("item-09")).not.toBeInTheDocument();
    expect(screen.getByText("item-10")).toBeInTheDocument();
    expect(screen.getByText("item-15")).toBeInTheDocument();
    expect(screen.queryByText("item-16")).not.toBeInTheDocument();

    const spacers = container.querySelectorAll('tbody tr[aria-hidden="true"]');
    expect(spacers[0]).toHaveStyle({ height: "200px" });
    expect(spacers[1]).toHaveStyle({ height: "680px" });
  });
});
