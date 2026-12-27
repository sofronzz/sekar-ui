import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  AreaChart,
  BarChart,
  DonutChart,
  HorizontalBarChart,
  LineChart,
  Sparkline,
  StackedBarChart,
} from "../../react/src/components/chart/chart";
import { SekarLocaleProvider } from "../../react/src/localization";
import { renderAndCheckA11y, expectNoA11yViolations } from "./test-utils/a11y";

const SAMPLE = [
  { label: "Jan", value: 10 },
  { label: "Feb", value: 20 },
  { label: "Mar", value: 30 },
];

const STACK_SAMPLE = [
  {
    label: "Q1",
    segments: [
      { name: "A", value: 10 },
      { name: "B", value: 20 },
    ],
  },
  {
    label: "Q2",
    segments: [
      { name: "A", value: 15 },
      { name: "B", value: 5 },
    ],
  },
];

describe("Chart locale formatting", () => {
  it("formats summary and values using the active locale", async () => {
    const user = userEvent.setup();
    render(
      <SekarLocaleProvider locale="id-ID">
        <BarChart data={[{ label: "Jan", value: 1234 }]} />
      </SekarLocaleProvider>,
    );

    const chart = screen.getByRole("group", { name: "Grafik batang: Jan: 1.234" });
    chart.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByText("Jan: 1.234")).toBeInTheDocument();
  });

  it("lets ariaLabel override the generated summary", () => {
    render(<BarChart data={SAMPLE} ariaLabel="Sales per month" />);
    expect(screen.getByRole("group", { name: "Sales per month" })).toBeInTheDocument();
  });

  it("formats donut total and legend percentages using the locale", () => {
    render(
      <DonutChart
        data={[
          { label: "A", value: 1000 },
          { label: "B", value: 234 },
        ]}
        locale="id-ID"
      />,
    );

    expect(screen.getByText("1.234")).toBeInTheDocument();
    expect(screen.getByText("81%")).toBeInTheDocument();
    expect(screen.getByText("19%")).toBeInTheDocument();
  });
});

describe("Chart keyboard navigation", () => {
  it("moves through points with Arrow/Home/End and clears with Escape", async () => {
    const user = userEvent.setup();
    render(<BarChart data={SAMPLE} />);

    const chart = screen.getByRole("group", { name: /Jan: 10, Feb: 20, Mar: 30/ });
    chart.focus();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByText("Jan: 10")).toBeInTheDocument();

    await user.keyboard("{End}");
    expect(screen.getByText("Mar: 30")).toBeInTheDocument();

    await user.keyboard("{ArrowLeft}");
    expect(screen.getByText("Feb: 20")).toBeInTheDocument();

    await user.keyboard("{Home}");
    expect(screen.getByText("Jan: 10")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByText("Feb: 20")).not.toBeInTheDocument();
  });
});

describe("Chart tooltip clamping", () => {
  it("clamps the tooltip away from horizontal edges and flips below near the top", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <AreaChart
        data={[
          { label: "Jan", value: 10 },
          { label: "Feb", value: 20 },
        ]}
      />,
    );

    const chart = screen.getByRole("group", { name: /Area chart/ });
    chart.focus();

    // First point sits at the left edge -> clamped to 12%, tooltip above point.
    await user.keyboard("{ArrowRight}");
    const leftTooltip = container.querySelector<HTMLElement>(".z-10");
    expect(leftTooltip).not.toBeNull();
    expect(leftTooltip?.style.left).toBe("12%");
    expect(leftTooltip?.className).toContain("-translate-y-full");

    // Last point sits at the right edge -> clamped to 88%, value at max so y near top -> below.
    await user.keyboard("{End}");
    const rightTooltip = container.querySelector<HTMLElement>(".z-10");
    expect(rightTooltip).not.toBeNull();
    expect(rightTooltip?.style.left).toBe("88%");
    expect(rightTooltip?.className).toContain("translate-y-2");
  });
});

describe("Chart axis label thinning", () => {
  const many = Array.from({ length: 20 }, (_, i) => ({
    label: `P${i}`,
    value: i + 1,
  }));

  function axisLabels(container: HTMLElement): string[] {
    const axis = container.querySelector('[data-slot="bar-chart"] > div.mt-2');
    expect(axis).not.toBeNull();
    return Array.from(axis?.querySelectorAll("span") ?? [])
      .map((span) => span.textContent ?? "")
      .filter((text) => text.length > 0);
  }

  it("thins axis labels when there are more than maxAxisLabels points", () => {
    const { container } = render(<BarChart data={many} maxAxisLabels={8} />);
    const shown = axisLabels(container);
    expect(shown.length).toBeLessThanOrEqual(9);
    expect(shown.length).toBeGreaterThan(0);
    expect(shown[0]).toBe("P0");
    expect(shown[shown.length - 1]).toBe("P19");
  });

  it("respects a custom maxAxisLabels value and keeps all labels when under the limit", () => {
    const { container: custom } = render(<BarChart data={many} maxAxisLabels={4} />);
    expect(axisLabels(custom).length).toBeLessThanOrEqual(5);

    const { container: small } = render(<BarChart data={SAMPLE} />);
    expect(axisLabels(small)).toEqual(["Jan", "Feb", "Mar"]);
  });
});

describe("Chart data-slot attributes", () => {
  it("marks every chart root with a stable data-slot", () => {
    const { container } = render(
      <div>
        <AreaChart data={SAMPLE} />
        <LineChart series={[{ name: "A", data: SAMPLE }]} />
        <BarChart data={SAMPLE} />
        <HorizontalBarChart data={SAMPLE} />
        <StackedBarChart data={STACK_SAMPLE} />
        <DonutChart data={SAMPLE} />
        <Sparkline data={SAMPLE} />
      </div>,
    );

    for (const slot of [
      "area-chart",
      "line-chart",
      "bar-chart",
      "horizontal-bar-chart",
      "stacked-bar-chart",
      "donut-chart",
      "sparkline",
    ]) {
      expect(container.querySelector(`[data-slot="${slot}"]`)).not.toBeNull();
    }
  });
});

describe("Chart accessibility audit", () => {
  it("passes axe for every chart type", async () => {
    const { a11y } = await renderAndCheckA11y(
      <div>
        <AreaChart data={SAMPLE} />
        <LineChart series={[{ name: "A", data: SAMPLE }]} />
        <BarChart data={SAMPLE} showValues />
        <HorizontalBarChart data={SAMPLE} />
        <StackedBarChart data={STACK_SAMPLE} />
        <DonutChart data={SAMPLE} />
        <Sparkline data={SAMPLE} />
      </div>,
    );
    expectNoA11yViolations(a11y);
  });
});
