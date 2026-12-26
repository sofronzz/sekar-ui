import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Combobox } from "../../react/src/components/combobox/combobox";
import { DateInput } from "../../react/src/components/date-input/date-input";
import { TimeInput } from "../../react/src/components/time-input/time-input";
import { Progress } from "../../react/src/components/progress/progress";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../../react/src/components/accordion/accordion";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../react/src/components/collapsible/collapsible";

const options = [
  { value: "a", label: "Apple" },
  { value: "b", label: "Banana" },
];

describe("Combobox accessibility", () => {
  it("uses aria-activedescendant and keeps focus in the input", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    function Controlled() {
      const [value, setValue] = React.useState("");
      return (
        <Combobox
          options={options}
          value={value}
          onChange={(next) => {
            setValue(next);
            onChange(next);
          }}
          aria-label="Fruit"
          name="fruit"
        />
      );
    }
    render(<Controlled />);

    const input = screen.getByRole("combobox", { name: "Fruit" });
    await user.click(input);
    const listbox = screen.getByRole("listbox");
    expect(input).toHaveAttribute("aria-controls", listbox.id);

    const apple = screen.getByRole("option", { name: "Apple" });
    expect(input).toHaveAttribute("aria-activedescendant", apple.id);
    expect(apple).toHaveAttribute("tabindex", "-1");

    await user.keyboard("{ArrowDown}");
    expect(input).toHaveAttribute(
      "aria-activedescendant",
      screen.getByRole("option", { name: "Banana" }).id,
    );

    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith("b");
    expect(input).toHaveFocus();
    expect(document.querySelector('input[name="fruit"]')).toHaveValue("b");
  });

  it("closes on Escape and shows the selected label when reopened", async () => {
    const user = userEvent.setup();
    render(<Combobox options={options} value="a" aria-label="Fruit" />);

    const input = screen.getByRole("combobox", { name: "Fruit" });
    expect(input).toHaveValue("Apple");

    await user.click(input);
    expect(input).toHaveValue("Apple");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(input).toHaveValue("Apple");
  });
});

describe("DateInput accessibility", () => {
  it("supports arrow-key movement and selects the focused day", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <DateInput
        aria-label="Birthday"
        name="birthday"
        defaultValue="2026-12-15"
        onChange={onChange}
      />,
    );

    const input = screen.getByLabelText("Birthday");
    await user.click(input);

    expect(screen.getByRole("grid")).toBeInTheDocument();
    const day15 = screen.getByRole("button", { name: "15 December 2026" });
    expect(day15).toHaveFocus();
    expect(day15.closest('[role="gridcell"]')).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{ArrowRight}");
    const day16 = screen.getByRole("button", { name: "16 December 2026" });
    expect(day16).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith("2026-12-16");
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
    expect(input).toHaveFocus();
    expect(document.querySelector('input[name="birthday"]')).toHaveValue("2026-12-16");
  });

  it("closes on Escape and returns focus to the input", async () => {
    const user = userEvent.setup();
    render(<DateInput aria-label="Birthday" defaultValue="2026-12-15" />);

    const input = screen.getByLabelText("Birthday");
    await user.click(input);
    expect(screen.getByRole("grid")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
    expect(input).toHaveFocus();
  });

  it("rejects out-of-range ISO values instead of rolling over", () => {
    render(<DateInput aria-label="Birthday" value="2024-13-45" />);
    expect(screen.getByLabelText("Birthday")).toHaveValue("");
  });
});

describe("TimeInput accessibility", () => {
  it("exposes labelled listboxes and supports keyboard selection", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <TimeInput aria-label="Start" defaultValue="09:30" onChange={onChange} />,
    );

    const input = screen.getByLabelText("Start");
    await user.click(input);

    expect(screen.getByRole("listbox", { name: "Hour" })).toBeInTheDocument();
    expect(screen.getByRole("listbox", { name: "Minute" })).toBeInTheDocument();

    const hour09 = container.querySelector<HTMLButtonElement>(
      '[data-time-option="hour-09"]',
    );
    expect(hour09).toHaveFocus();

    await user.keyboard("{ArrowDown}");
    expect(onChange).toHaveBeenLastCalledWith("10:30");

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(input).toHaveFocus();
  });
});

describe("Progress accessibility", () => {
  it("forwards ARIA attributes to the progressbar element", () => {
    render(<Progress value={40} aria-label="Upload progress" />);
    const bar = screen.getByRole("progressbar", { name: "Upload progress" });
    expect(bar).toHaveAttribute("aria-valuenow", "40");
    expect(bar).toHaveAttribute("aria-valuetext", "40%");
  });
});

describe("Disclosure hidden-content accessibility", () => {
  it("marks closed forceMount accordion content inert and aria-hidden", async () => {
    const user = userEvent.setup();
    render(
      <Accordion type="single" defaultValue="a">
        <AccordionItem value="a">
          <AccordionTrigger>One</AccordionTrigger>
          <AccordionContent forceMount>
            <button type="button">Inside</button>
          </AccordionContent>
        </AccordionItem>
      </Accordion>,
    );

    const trigger = screen.getByRole("button", { name: "One" });
    const content = document.querySelector('[data-slot="accordion-content"]');
    expect(content).not.toHaveAttribute("inert");

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(content).toHaveAttribute("inert");
    expect(content).toHaveAttribute("aria-hidden", "true");
  });

  it("marks closed forceMount collapsible content inert and aria-hidden", async () => {
    const user = userEvent.setup();
    render(
      <Collapsible>
        <CollapsibleTrigger>Toggle</CollapsibleTrigger>
        <CollapsibleContent forceMount>
          <button type="button">Inside</button>
        </CollapsibleContent>
      </Collapsible>,
    );

    const content = document.querySelector('[data-slot="collapsible-content"]');
    expect(content).toHaveAttribute("inert");
    await user.click(screen.getByRole("button", { name: "Toggle" }));
    expect(content).not.toHaveAttribute("inert");
  });
});
