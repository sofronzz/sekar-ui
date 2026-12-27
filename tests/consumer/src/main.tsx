import * as React from "react";
import {
  Badge,
  Button,
  CommandPalette,
  DataTable,
  DateCalendar,
  SekarLocaleProvider,
  SekarProvider,
  TreeView,
  type DataTableColumn,
} from "@sofronzz/sekar-ui";
import "@sofronzz/sekar-ui/styles.css";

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

/** Consumer smoke fixture: exercises types and runtime exports from the built package. */
export function App() {
  const [selected, setSelected] = React.useState<string>();
  return (
    <SekarProvider mode="system">
      <SekarLocaleProvider locale="id-ID">
        <main>
          <Button variant="primary" onClick={() => setSelected("saved")}>
            Save
          </Button>
          <Badge variant="accent">New</Badge>
          <DataTable columns={columns} data={rows} rowKey={(row) => row.id} />
          <DateCalendar defaultMonth="2024-01-01" onChange={setSelected} />
          <CommandPalette
            open={false}
            items={[{ id: "save", label: "Save" }]}
            onOpenChange={() => {}}
          />
          <TreeView items={[{ id: "a", label: "Node" }]} />
          <output>{selected}</output>
        </main>
      </SekarLocaleProvider>
    </SekarProvider>
  );
}
