// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import * as React from "react";
import { renderToString } from "react-dom/server";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  AreaChart,
  Avatar,
  AvatarGroup,
  Badge,
  BarChart,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Carousel,
  CarouselContent,
  CarouselItem,
  Checkbox,
  CodeBlock,
  Combobox,
  CommandPalette,
  ContentState,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  DataTable,
  DateCalendar,
  DateInput,
  DateRangePicker,
  DescriptionItem,
  DescriptionList,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DonutChart,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  FileUpload,
  Grid,
  GridItem,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Input,
  Label,
  LineChart,
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
  MetricCard,
  NavigationItem,
  Pagination,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Progress,
  RadioGroup,
  RadioGroupItem,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  RichTextEditor,
  ScrollArea,
  SearchField,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Sheet,
  SheetContent,
  SheetTitle,
  Skeleton,
  Slider,
  Sparkline,
  Spinner,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  Timeline,
  TimelineItem,
  TimeInput,
  ToastProvider,
  ToggleButton,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TreeView,
  type DataTableColumn,
} from "../../react/src/index";
import { SekarLocaleProvider } from "../../react/src/localization";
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

/**
 * A broad tree exercising every exported component under SSR. Components that
 * rely on browser APIs must guard them behind effects/handlers.
 */
function Everything() {
  return (
    <SekarProvider mode="light">
      <SekarLocaleProvider locale="id-ID">
        <Button>Save</Button>
        <Badge>New</Badge>
        <Input placeholder="Name" />
        <Textarea placeholder="Notes" />
        <Label htmlFor="ssr-input">Label</Label>
        <SearchField />
        <Combobox options={[{ value: "a", label: "Alpha" }]} />
        <DateInput defaultValue="2024-01-10" />
        <TimeInput defaultValue="09:30" />
        <Checkbox defaultChecked />
        <Switch defaultChecked />
        <ToggleButton>Bold</ToggleButton>
        <Progress value={40} aria-label="Progress" />
        <Separator />
        <Skeleton />
        <Spinner />
        <Card>
          <CardHeader>
            <CardTitle>Card</CardTitle>
          </CardHeader>
          <CardContent>Body</CardContent>
        </Card>
        <MetricCard label="Revenue" value="12.345" />
        <ContentState state="empty" title="Empty" />
        <Pagination totalPages={3} page={1} onPageChange={() => {}} />
        <NavigationItem label="Home" />
        <CodeBlock code="const x = 1;" />
        <FileUpload />
        <RichTextEditor value="<p>Hello</p>" />
        <DataTable columns={columns} data={rows} rowKey={(row) => row.id} />
        <AreaChart data={[{ label: "Jan", value: 10 }]} />
        <LineChart series={[{ name: "A", data: [{ label: "Jan", value: 10 }] }]} />
        <BarChart data={[{ label: "Jan", value: 10 }]} />
        <DonutChart data={[{ label: "A", value: 10 }]} />
        <Sparkline data={[{ label: "Jan", value: 10 }]} />
        <Grid cols={2}>
          <GridItem>One</GridItem>
        </Grid>
        <DescriptionList>
          <DescriptionItem label="Key">Value</DescriptionItem>
        </DescriptionList>
        <Timeline>
          <TimelineItem title="Event" />
        </Timeline>
        <Tabs defaultValue="a">
          <TabsList>
            <TabsTrigger value="a">A</TabsTrigger>
          </TabsList>
          <TabsContent value="a">Panel</TabsContent>
        </Tabs>
        <Accordion type="single" defaultValue="a">
          <AccordionItem value="a">
            <AccordionTrigger>Title</AccordionTrigger>
            <AccordionContent>Body</AccordionContent>
          </AccordionItem>
        </Accordion>
        <Carousel>
          <CarouselContent>
            <CarouselItem>Slide</CarouselItem>
          </CarouselContent>
        </Carousel>
        <Dialog>
          <DialogContent>
            <DialogTitle>Dialog</DialogTitle>
            <DialogDescription>Description</DialogDescription>
          </DialogContent>
        </Dialog>
        <Sheet>
          <SheetContent>
            <SheetTitle>Sheet</SheetTitle>
          </SheetContent>
        </Sheet>
        <DropdownMenu>
          <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Item</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Select>
          <SelectTrigger aria-label="Fruit">
            <SelectValue placeholder="Pick" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">Apple</SelectItem>
          </SelectContent>
        </Select>
        <Tooltip>
          <TooltipTrigger>Tip</TooltipTrigger>
          <TooltipContent>Hint</TooltipContent>
        </Tooltip>
        <Popover>
          <PopoverTrigger>Open</PopoverTrigger>
          <PopoverContent>Body</PopoverContent>
        </Popover>
        <HoverCard>
          <HoverCardTrigger href="/x">Hover</HoverCardTrigger>
          <HoverCardContent>Body</HoverCardContent>
        </HoverCard>
        <ContextMenu>
          <ContextMenuTrigger>
            <div>Context</div>
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem>Copy</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
        <Menubar>
          <MenubarMenu>
            <MenubarTrigger>File</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>New</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
        <ScrollArea>
          <div>Scroll</div>
        </ScrollArea>
        <AvatarGroup>
          <Avatar name="Ani One" />
        </AvatarGroup>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Page</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <RadioGroup defaultValue="a">
          <RadioGroupItem value="a" id="ssr-radio" />
        </RadioGroup>
        <Slider defaultValue={[20]} />
        <DateCalendar defaultMonth="2024-01-01" />
        <DateRangePicker defaultValue={{ start: "2024-01-10" }} />
        <CommandPalette
          items={[{ id: "a", label: "Alpha" }]}
          open={false}
          onOpenChange={() => {}}
        />
        <ResizablePanelGroup>
          <ResizablePanel defaultSize={50}>Left</ResizablePanel>
          <ResizableHandle />
          <ResizablePanel defaultSize={50}>Right</ResizablePanel>
        </ResizablePanelGroup>
        <TreeView items={[{ id: "a", label: "Node" }]} />
        <ToastProvider>
          <div>Toast host</div>
        </ToastProvider>
      </SekarLocaleProvider>
    </SekarProvider>
  );
}

describe("SSR renderToString", () => {
  it("renders the full component catalog without throwing", () => {
    // Radix and React emit useLayoutEffect warnings on the server; those are
    // expected and not failures. Fail on any actual render error.
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    let html = "";
    expect(() => {
      html = renderToString(<Everything />);
    }).not.toThrow();
    errorSpy.mockRestore();

    expect(html).toContain("Save");
    expect(html).toContain("data-slot=\"button\"");
    expect(html).toContain("data-slot=\"data-table\"");
    expect(html).toContain("data-slot=\"calendar\"");
    expect(html).toContain("Januari");
    expect(html).toContain("data-sekar-locale=\"id-ID\"");
  });
});
