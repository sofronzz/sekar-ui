import { useState } from "react";
import { createRoot } from "react-dom/client";
import "../../../dist/styles.css";
import {
  Avatar,
  AvatarGroup,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Checkbox,
  CommandPalette,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  DataTable,
  DateCalendar,
  DateRangePicker,
  FileUpload,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Input,
  Label,
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
  NavigationItem,
  Popover,
  PopoverContent,
  PopoverTrigger,
  RadioGroup,
  RadioGroupItem,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  ScrollArea,
  Slider,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  TreeView,
  type CommandPaletteItem,
  type DataTableColumn,
  type DataTableFilter,
} from "../../../src/index";

interface Person {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
}

const people: Person[] = [
  {
    id: "1",
    name: "Alice Johnson",
    email: "alice@example.com",
    role: "Admin",
    status: "active",
  },
  {
    id: "2",
    name: "Bob Smith",
    email: "bob@example.com",
    role: "Member",
    status: "active",
  },
  {
    id: "3",
    name: "Charlie Brown",
    email: "charlie@example.com",
    role: "Viewer",
    status: "inactive",
  },
  {
    id: "4",
    name: "Diana Prince",
    email: "diana@example.com",
    role: "Admin",
    status: "active",
  },
  {
    id: "5",
    name: "Evan Wright",
    email: "evan@example.com",
    role: "Member",
    status: "inactive",
  },
  {
    id: "6",
    name: "Fiona Green",
    email: "fiona@example.com",
    role: "Viewer",
    status: "active",
  },
  {
    id: "7",
    name: "George Hall",
    email: "george@example.com",
    role: "Member",
    status: "active",
  },
];

const baseColumns: DataTableColumn<Person>[] = [
  { key: "name", header: "Name", accessor: (person) => person.name },
  {
    key: "email",
    header: "Email",
    accessor: (person) => person.email,
    sortable: false,
  },
  { key: "role", header: "Role", accessor: (person) => person.role },
  { key: "status", header: "Status", accessor: (person) => person.status },
];

const roleFilter: DataTableFilter<Person> = {
  key: "role",
  label: "Role",
  options: ["Admin", "Member", "Viewer"],
};

const SCENARIOS = [
  "components",
  "phase7",
  "file-upload",
  "tabs",
  "navigation",
  "data-table-basic",
  "data-table-sortable",
  "data-table-selectable",
  "data-table-search-filter",
  "data-table-empty",
  "data-table-loading",
  "data-table-full",
] as const;

type Scenario = (typeof SCENARIOS)[number];

function resolveScenario(): Scenario {
  const raw = new URLSearchParams(window.location.search).get("scenario");
  if (raw && (SCENARIOS as readonly string[]).includes(raw)) {
    return raw as Scenario;
  }
  return "components";
}

function ButtonFixture() {
  const [clicks, setClicks] = useState(0);
  return (
    <section aria-labelledby="button-heading">
      <h2 id="button-heading">Button</h2>
      <div style={{ display: "flex", gap: 12 }}>
        <Button onClick={() => setClicks((count) => count + 1)}>
          Save changes
        </Button>
        <Button disabled>Disabled action</Button>
      </div>
      <output data-testid="button-clicks">{clicks}</output>
    </section>
  );
}

function InputFixture() {
  const [value, setValue] = useState("");
  return (
    <section aria-labelledby="input-heading">
      <h2 id="input-heading">Input</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="you@example.com"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      </div>
      <output data-testid="input-value">{value}</output>
    </section>
  );
}

function CheckboxFixture() {
  const [checked, setChecked] = useState(false);
  return (
    <section aria-labelledby="checkbox-heading">
      <h2 id="checkbox-heading">Checkbox</h2>
      <Checkbox
        aria-label="Accept terms"
        checked={checked}
        onCheckedChange={setChecked}
      />
      <output data-testid="checkbox-state">{String(checked)}</output>
    </section>
  );
}

function TabsFixture() {
  return (
    <section aria-labelledby="tabs-heading">
      <h2 id="tabs-heading">Tabs</h2>
      <Tabs defaultValue="overview">
        <TabsList aria-label="Account sections">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <p>Overview panel</p>
          <Button>Panel action</Button>
        </TabsContent>
        <TabsContent value="activity">
          <p>Activity panel</p>
        </TabsContent>
      </Tabs>
    </section>
  );
}

function NavigationFixture() {
  const [active, setActive] = useState("Users");
  const [clicks, setClicks] = useState(0);
  const select = (label: string) => {
    setActive(label);
    setClicks((count) => count + 1);
  };
  return (
    <section aria-labelledby="navigation-heading">
      <h2 id="navigation-heading">Navigation</h2>
      <nav aria-label="Main navigation">
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            width: 220,
          }}
        >
          <NavigationItem
            label="Users"
            active={active === "Users"}
            onClick={() => select("Users")}
          />
          <NavigationItem
            label="Settings"
            active={active === "Settings"}
            onClick={() => select("Settings")}
          />
        </div>
      </nav>
      <output data-testid="navigation-clicks">{clicks}</output>
    </section>
  );
}

function FileUploadFixture() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <section aria-labelledby="upload-heading">
      <h2 id="upload-heading">File upload</h2>
      <FileUpload onChange={setFiles} />
      <output data-testid="file-count">{files.length}</output>
    </section>
  );
}

function Phase7Fixture() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteSelected, setPaletteSelected] = useState("");
  const [treeSelected, setTreeSelected] = useState("");
  const [layout, setLayout] = useState("");
  const [calendarDate, setCalendarDate] = useState("");
  const [range, setRange] = useState("{}");
  const [sliderValue, setSliderValue] = useState(40);

  const commands: CommandPaletteItem[] = [
    { id: "save", label: "Save file", group: "File", shortcut: "⌘S" },
    { id: "new", label: "New project", group: "File" },
    {
      id: "settings",
      label: "Open settings",
      group: "App",
      keywords: ["preferences"],
    },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <section aria-labelledby="avatar-heading">
        <h2 id="avatar-heading">Avatar</h2>
        <AvatarGroup max={2}>
          <Avatar name="Ani One" />
          <Avatar name="Budi Two" />
          <Avatar name="Citra Three" />
        </AvatarGroup>
      </section>

      <section aria-labelledby="breadcrumb-heading">
        <h2 id="breadcrumb-heading">Breadcrumb</h2>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#home">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Dashboard</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </section>

      <section aria-labelledby="radio-heading">
        <h2 id="radio-heading">Radio</h2>
        <RadioGroup defaultValue="a" aria-label="Plan">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <RadioGroupItem value="a" id="browser-plan-a" />
            <label htmlFor="browser-plan-a">Basic</label>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <RadioGroupItem value="b" id="browser-plan-b" />
            <label htmlFor="browser-plan-b">Pro</label>
          </div>
        </RadioGroup>
      </section>

      <section aria-labelledby="slider-heading">
        <h2 id="slider-heading">Slider</h2>
        <div style={{ maxWidth: 240 }}>
          <Slider
            value={[sliderValue]}
            onValueChange={(values) => setSliderValue(values[0] ?? 0)}
            max={100}
            step={10}
            aria-label="Volume"
          />
        </div>
        <output data-testid="slider-output">{sliderValue}</output>
      </section>

      <section aria-labelledby="popover-heading">
        <h2 id="popover-heading">Popover</h2>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">Show popover</Button>
          </PopoverTrigger>
          <PopoverContent>Popover body</PopoverContent>
        </Popover>
      </section>

      <section aria-labelledby="hovercard-heading">
        <h2 id="hovercard-heading">Hover card</h2>
        <HoverCard openDelay={0}>
          <HoverCardTrigger href="#profile">@sekar</HoverCardTrigger>
          <HoverCardContent>Hover card body</HoverCardContent>
        </HoverCard>
      </section>

      <section aria-labelledby="scroll-area-heading">
        <h2 id="scroll-area-heading">Scroll area</h2>
        <ScrollArea style={{ height: 96, width: 240 }}>
          <div style={{ height: 240, padding: 8 }}>Scrollable body</div>
        </ScrollArea>
      </section>

      <section aria-labelledby="context-menu-heading">
        <h2 id="context-menu-heading">Context menu</h2>
        <ContextMenu>
          <ContextMenuTrigger>
            <div
              style={{ padding: 12, border: "1px dashed currentColor" }}
              tabIndex={0}
            >
              Right click target
            </div>
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem>Copy</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </section>

      <section aria-labelledby="menubar-heading">
        <h2 id="menubar-heading">Menubar</h2>
        <Menubar>
          <MenubarMenu>
            <MenubarTrigger>File</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>New</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
      </section>

      <section aria-labelledby="calendar-heading">
        <h2 id="calendar-heading">Calendar</h2>
        <DateCalendar
          defaultMonth="2024-01-01"
          onChange={setCalendarDate}
          ariaLabel="Choose date"
        />
        <output data-testid="calendar-output">{calendarDate}</output>
      </section>

      <section aria-labelledby="range-heading">
        <h2 id="range-heading">Date range</h2>
        <div style={{ maxWidth: 320 }}>
          <DateRangePicker
            defaultValue={{ start: "2024-01-10" }}
            onChange={(next) => setRange(JSON.stringify(next))}
          />
        </div>
        <output data-testid="range-output">{range}</output>
      </section>

      <section aria-labelledby="palette-heading">
        <h2 id="palette-heading">Command palette</h2>
        <Button onClick={() => setPaletteOpen(true)}>Open palette</Button>
        <CommandPalette
          open={paletteOpen}
          onOpenChange={setPaletteOpen}
          items={commands}
          onSelect={(item) => setPaletteSelected(item.id)}
        />
        <output data-testid="palette-output">{paletteSelected}</output>
      </section>

      <section aria-labelledby="resizable-heading">
        <h2 id="resizable-heading">Resizable</h2>
        <div style={{ height: 120, maxWidth: 420 }}>
          <ResizablePanelGroup
            onLayout={(sizes) =>
              setLayout(sizes.map((size) => Math.round(size)).join("/"))
            }
          >
            <ResizablePanel defaultSize={50}>Left panel</ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={50}>Right panel</ResizablePanel>
          </ResizablePanelGroup>
        </div>
        <output data-testid="layout-output">{layout}</output>
      </section>

      <section aria-labelledby="tree-heading">
        <h2 id="tree-heading">Tree view</h2>
        <TreeView
          items={[
            {
              id: "a",
              label: "Folder A",
              children: [
                { id: "a1", label: "File A1" },
                { id: "a2", label: "File A2" },
              ],
            },
            { id: "b", label: "Folder B" },
          ]}
          defaultExpandedIds={[]}
          onSelect={setTreeSelected}
          ariaLabel="Files"
        />
        <output data-testid="tree-output">{treeSelected}</output>
      </section>
    </div>
  );
}

function DataTableScenario({ scenario }: { scenario: Scenario }) {
  const [rowClicks, setRowClicks] = useState<string[]>([]);
  const [nestedClicks, setNestedClicks] = useState<string[]>([]);
  const [selection, setSelection] = useState<Person[]>([]);

  const recordRow = (person: Person) =>
    setRowClicks((previous) => [...previous, person.name]);
  const recordNested = (label: string) =>
    setNestedClicks((previous) => [...previous, label]);

  const actionColumn: DataTableColumn<Person> = {
    key: "actions",
    header: "Actions",
    sortable: false,
    render: (person) => (
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <button
          type="button"
          onClick={() => recordNested(`button:${person.name}`)}
        >
          Edit {person.name}
        </button>
        <a
          href={`#details-${person.id}`}
          onClick={(event) => {
            event.preventDefault();
            recordNested(`link:${person.name}`);
          }}
        >
          View {person.name}
        </a>
      </div>
    ),
  };

  if (scenario === "data-table-basic") {
    return (
      <DataTable
        columns={baseColumns}
        data={people}
        rowKey={(person) => person.id}
      />
    );
  }

  if (scenario === "data-table-sortable") {
    return (
      <DataTable
        columns={baseColumns}
        data={people}
        rowKey={(person) => person.id}
        defaultSort={{ key: "name", dir: "asc" }}
      />
    );
  }

  if (scenario === "data-table-selectable") {
    return (
      <>
        <DataTable
          columns={baseColumns}
          data={people}
          rowKey={(person) => person.id}
          selectable
          onSelectionChange={setSelection}
        />
        <output data-testid="selection-output">
          {selection.map((person) => person.name).join(",")}
        </output>
      </>
    );
  }

  if (scenario === "data-table-search-filter") {
    return (
      <DataTable
        columns={baseColumns}
        data={people}
        rowKey={(person) => person.id}
        searchable
        filters={[roleFilter]}
      />
    );
  }

  if (scenario === "data-table-empty") {
    return (
      <DataTable
        columns={baseColumns}
        data={[]}
        rowKey={(person) => person.id}
        emptyState={<p>No people found</p>}
      />
    );
  }

  if (scenario === "data-table-loading") {
    return (
      <DataTable
        columns={baseColumns}
        data={people}
        rowKey={(person) => person.id}
        loading
        loadingRows={3}
      />
    );
  }

  return (
    <>
      <DataTable
        columns={[...baseColumns, actionColumn]}
        data={people}
        rowKey={(person) => person.id}
        searchable
        filters={[roleFilter]}
        selectable
        onSelectionChange={setSelection}
        onRowClick={recordRow}
        pageSize={3}
        pageSizeOptions={[3, 6]}
        defaultSort={{ key: "name", dir: "asc" }}
      />
      <output data-testid="row-click-output">{rowClicks.join(",")}</output>
      <output data-testid="nested-click-output">
        {nestedClicks.join(",")}
      </output>
      <output data-testid="selection-output">
        {selection.map((person) => person.name).join(",")}
      </output>
    </>
  );
}

function App() {
  const scenario = resolveScenario();

  return (
    <main style={{ padding: 16 }}>
      <h1 style={{ fontSize: 20, marginBottom: 16 }}>
        Sekar UI browser fixture
      </h1>
      {scenario === "phase7" ? (
        <Phase7Fixture />
      ) : scenario === "components" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <ButtonFixture />
          <InputFixture />
          <CheckboxFixture />
          <TabsFixture />
          <NavigationFixture />
          <FileUploadFixture />
        </div>
      ) : scenario === "file-upload" ? (
        <FileUploadFixture />
      ) : scenario === "tabs" ? (
        <TabsFixture />
      ) : scenario === "navigation" ? (
        <NavigationFixture />
      ) : (
        <section aria-labelledby="table-heading">
          <h2 id="table-heading">Data table</h2>
          <DataTableScenario scenario={scenario} />
        </section>
      )}
    </main>
  );
}

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element not found");
}

createRoot(rootElement).render(<App />);
