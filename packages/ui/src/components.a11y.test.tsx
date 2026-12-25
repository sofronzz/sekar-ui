import { describe, it } from "vitest";
import { Button } from "../../react/src/components/button/button";
import { Checkbox } from "../../react/src/components/checkbox/checkbox";
import { FileUpload } from "../../react/src/components/file-upload/file-upload";
import { Input } from "../../react/src/components/input/input";
import { Label } from "../../react/src/components/label/label";
import { NavigationItem } from "../../react/src/components/navigation-item/navigation-item";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../react/src/components/tabs/tabs";
import {
  expectNoA11yViolations,
  renderAndCheckA11y,
} from "./test-utils/a11y";

describe("Component accessibility (axe)", () => {
  it("Button", async () => {
    const { a11y } = await renderAndCheckA11y(
      <>
        <Button>Save changes</Button>
        <Button disabled>Disabled action</Button>
      </>,
    );

    expectNoA11yViolations(a11y);
  });

  it("Input with Label", async () => {
    const { a11y } = await renderAndCheckA11y(
      <>
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" placeholder="you@example.com" />
      </>,
    );

    expectNoA11yViolations(a11y);
  });

  it("Checkbox", async () => {
    const { a11y } = await renderAndCheckA11y(
      <Checkbox aria-label="Accept terms" defaultChecked />,
    );

    expectNoA11yViolations(a11y);
  });

  it("Tabs", async () => {
    const { a11y } = await renderAndCheckA11y(
      <Tabs defaultValue="one">
        <TabsList>
          <TabsTrigger value="one">One</TabsTrigger>
          <TabsTrigger value="two">Two</TabsTrigger>
        </TabsList>
        <TabsContent value="one">First panel</TabsContent>
        <TabsContent value="two">Second panel</TabsContent>
      </Tabs>,
    );

    expectNoA11yViolations(a11y);
  });

  it("NavigationItem", async () => {
    const { a11y } = await renderAndCheckA11y(
      <nav aria-label="Main navigation">
        <NavigationItem label="Users" active />
        <NavigationItem label="Settings" />
      </nav>,
    );

    expectNoA11yViolations(a11y);
  });

  it("FileUpload", async () => {
    const { a11y } = await renderAndCheckA11y(<FileUpload />);

    expectNoA11yViolations(a11y);
  });
});
