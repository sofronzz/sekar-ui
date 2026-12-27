import { describe, expect, it, vi } from "vitest";
import * as React from "react";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { act, fireEvent, screen } from "@testing-library/react";
import {
  Button,
  Checkbox,
  DataTable,
  DateCalendar,
  SekarLocaleProvider,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tooltip,
  TooltipTrigger,
  type DataTableColumn,
} from "../../react/src/index";
import { SekarProvider } from "./provider";

interface Row {
  id: string;
  name: string;
}

const rows: Row[] = [
  { id: "1", name: "Ani" },
  { id: "2", name: "Budi" },
];

const columns: DataTableColumn<Row>[] = [
  { key: "name", header: "Name", accessor: (row) => row.name, sortable: true },
];

function App({ onSave }: { onSave: () => void }) {
  return (
    <SekarProvider mode="light">
      <SekarLocaleProvider locale="id-ID">
        <Button onClick={onSave}>Save</Button>
        <Checkbox defaultChecked />
        <Tabs defaultValue="a">
          <TabsList>
            <TabsTrigger value="a">A</TabsTrigger>
            <TabsTrigger value="b">B</TabsTrigger>
          </TabsList>
          <TabsContent value="a">Panel A</TabsContent>
          <TabsContent value="b">Panel B</TabsContent>
        </Tabs>
        <DataTable columns={columns} data={rows} rowKey={(row) => row.id} />
        <DateCalendar defaultMonth="2024-01-01" />
        <Tooltip>
          <TooltipTrigger>Tip</TooltipTrigger>
        </Tooltip>
      </SekarLocaleProvider>
    </SekarProvider>
  );
}

describe("SSR hydration", () => {
  it("hydrates server HTML without mismatch errors and stays interactive", async () => {
    const onSave = vi.fn();
    const errors: string[] = [];
    const errorSpy = vi.spyOn(console, "error").mockImplementation((...args) => {
      errors.push(args.map(String).join(" "));
    });

    const html = renderToString(<App onSave={onSave} />);

    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.appendChild(container);

    await act(async () => {
      hydrateRoot(container, <App onSave={onSave} />);
    });

    errorSpy.mockRestore();

    const hydrationErrors = errors.filter(
      (message) =>
        !/useLayoutEffect does nothing on the server/i.test(message) &&
        /hydrat|did not match|server rendered|mismatch/i.test(message),
    );
    expect(hydrationErrors).toEqual([]);

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledTimes(1);

    container.remove();
  });
});
