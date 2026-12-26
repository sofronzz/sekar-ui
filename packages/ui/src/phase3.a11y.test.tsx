import { describe, expect, it } from "vitest";
import { fireEvent, render } from "@testing-library/react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../../react/src/components/dialog/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "../../react/src/components/sheet/sheet";
import { Combobox } from "../../react/src/components/combobox/combobox";
import { Pagination } from "../../react/src/components/pagination/pagination";
import { Alert } from "../../react/src/components/alert/alert";
import { MetricCard } from "../../react/src/components/metric-card/metric-card";
import { ContentState } from "../../react/src/components/content-state/content-state";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../react/src/components/tabs/tabs";
import {
  checkA11y,
  expectNoA11yViolations,
  renderAndCheckA11y,
} from "./test-utils/a11y";

const options = [
  { value: "a", label: "Apple" },
  { value: "b", label: "Banana" },
];

describe("Phase 3 accessibility (axe)", () => {
  it("Dialog open", async () => {
    const { a11y } = await renderAndCheckA11y(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogDescription>Update your details.</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    expectNoA11yViolations(a11y);
  });

  it("Sheet open", async () => {
    const { a11y } = await renderAndCheckA11y(
      <Sheet open>
        <SheetContent>
          <SheetTitle>Filters</SheetTitle>
          <SheetDescription>Refine the table results.</SheetDescription>
        </SheetContent>
      </Sheet>,
    );
    expectNoA11yViolations(a11y);
  });

  it("Combobox listbox open", async () => {
    const { container } = render(
      <Combobox options={options} aria-label="Fruit" />,
    );
    const input = container.querySelector<HTMLInputElement>('[role="combobox"]');
    if (!input) throw new Error("combobox input missing");
    fireEvent.focus(input);
    fireEvent.click(input);
    expect(container.querySelector('[role="listbox"]')).not.toBeNull();
    const a11y = await checkA11y(container);
    expectNoA11yViolations(a11y);
  });

  it("Pagination", async () => {
    const { a11y } = await renderAndCheckA11y(
      <Pagination page={2} totalPages={10} onPageChange={() => {}} />,
    );
    expectNoA11yViolations(a11y);
  });

  it("Alert variants", async () => {
    const { a11y } = await renderAndCheckA11y(
      <>
        <Alert variant="info" title="Info" description="Message" />
        <Alert variant="success" title="Saved" description="Done" />
        <Alert variant="warning" title="Careful" description="Check this" />
        <Alert variant="danger" title="Failed" description="Try again" />
      </>,
    );
    expectNoA11yViolations(a11y);
  });

  it("MetricCard and ContentState", async () => {
    const { a11y } = await renderAndCheckA11y(
      <>
        <MetricCard label="Revenue" value="100" trend="12%" trendDirection="down" />
        <ContentState state="loading" title="Loading data" description="Please wait" />
      </>,
    );
    expectNoA11yViolations(a11y);
  });

  it("Tabs vertical with forceMount panel", async () => {
    const { a11y } = await renderAndCheckA11y(
      <Tabs defaultValue="one" orientation="vertical">
        <TabsList>
          <TabsTrigger value="one">One</TabsTrigger>
          <TabsTrigger value="two">Two</TabsTrigger>
        </TabsList>
        <TabsContent value="one">First</TabsContent>
        <TabsContent value="two" forceMount>
          Hidden panel
        </TabsContent>
      </Tabs>,
    );
    expectNoA11yViolations(a11y);
  });
});
