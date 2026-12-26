import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToastProvider, useToast } from "../../react/src/components/toast/toast";
import { BarChart, DonutChart } from "../../react/src/components/chart/chart";

function ToastTrigger() {
  const { toast } = useToast();
  return (
    <button
      type="button"
      onClick={() =>
        toast({ title: "Saved", description: "All good", variant: "danger", duration: 30 })
      }
    >
      Show
    </button>
  );
}

describe("Toast behavior", () => {
  it("auto-dismisses toasts and exposes localized labels", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider messages={{ notifications: "Notifikasi", dismiss: "Tutup" }}>
        <ToastTrigger />
      </ToastProvider>,
    );

    expect(screen.getByRole("region", { name: "Notifikasi" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Show" }));

    expect(screen.getByText("Saved")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tutup" })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.queryByText("Saved")).not.toBeInTheDocument();
    });
  });
});

describe("Chart accessibility", () => {
  it("renders 0 rather than 1 for an empty donut", () => {
    render(<DonutChart data={[]} />);
    expect(screen.getByText("0")).toBeInTheDocument();
    expect(screen.queryByText("1")).not.toBeInTheDocument();
  });

  it("exposes a data summary and supports keyboard navigation", async () => {
    const user = userEvent.setup();
    render(
      <BarChart
        data={[
          { label: "Jan", value: 10 },
          { label: "Feb", value: 20 },
        ]}
      />,
    );

    const chart = screen.getByRole("group", { name: /Jan: 10, Feb: 20/ });
    expect(chart).toHaveAttribute("tabindex", "0");

    chart.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByText("Jan: 10")).toBeInTheDocument();
  });
});
