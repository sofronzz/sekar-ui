import * as React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  SekarLocaleProvider,
  createSekarLocale,
  useSekarLocale,
} from "../../react/src/localization";
import { DateInput } from "../../react/src/components/date-input/date-input";
import { TimeInput } from "../../react/src/components/time-input/time-input";
import { Pagination } from "../../react/src/components/pagination/pagination";
import { DataTable, type DataTableColumn } from "../../react/src/components/data-table/data-table";
import { Combobox } from "../../react/src/components/combobox/combobox";
import { RichTextEditor } from "../../react/src/components/rich-text-editor/rich-text-editor";
import { Dialog, DialogContent, DialogTitle } from "../../react/src/components/dialog/dialog";
import { Carousel, CarouselContent, CarouselItem } from "../../react/src/components/carousel/carousel";
import { FileUpload } from "../../react/src/components/file-upload/file-upload";
import { BarChart } from "../../react/src/components/chart/chart";
import { Spinner } from "../../react/src/components/spinner/spinner";
import { Alert } from "../../react/src/components/alert/alert";
import { Tabs, TabsList, TabsTrigger } from "../../react/src/components/tabs/tabs";
import { MetricCard } from "../../react/src/components/metric-card/metric-card";
import { CodeBlock } from "../../react/src/components/code-block/code-block";

function LocaleId({ children }: { children: React.ReactNode }) {
  return <SekarLocaleProvider locale="id-ID">{children}</SekarLocaleProvider>;
}

describe("createSekarLocale", () => {
  it("formats dates, numbers, currency, percent and compact numbers per locale", () => {
    const en = createSekarLocale("en-US");
    const id = createSekarLocale("id-ID");
    const date = new Date(2026, 11, 15);

    expect(en.date.formatDate(date)).toMatch(/12.*15.*2026/);
    expect(id.date.formatDate(date)).toMatch(/15.*12.*2026/);
    expect(en.date.formatDate(date)).not.toBe(id.date.formatDate(date));

    expect(en.number.formatNumber(1234.5)).toBe("1,234.5");
    expect(id.number.formatNumber(1234.5)).toBe("1.234,5");

    expect(en.number.formatCurrency(1000, "USD")).toContain("$");
    expect(id.number.formatCurrency(1000, "IDR")).toContain("Rp");
    expect(id.number.formatCurrency(1000, "IDR")).toMatch(/1\.000/);

    expect(en.number.formatPercent(0.25)).toBe("25%");
    expect(en.number.formatCompact(1200)).toMatch(/1\.2K/i);
    expect(id.number.formatCompact(1200)).toMatch(/1[,.]2/i);

    expect(en.date.formatRelativeTime(-1, "day")).toBe("yesterday");
    expect(id.date.formatRelativeTime(-1, "day")).toBe("kemarin");
  });

  it("exposes calendar metadata per locale", () => {
    const en = createSekarLocale("en-US");
    const id = createSekarLocale("id-ID");

    expect(en.date.firstDayOfWeek).toBe(0);
    expect(id.date.firstDayOfWeek).toBe(1);
    expect(en.date.months[0]).toBe("January");
    expect(id.date.months[0]).toBe("Januari");
    expect(id.date.weekdaysLong[1]).toBe("Senin");
    expect(en.date.timeFormat).toBe("12h");
    expect(id.date.timeFormat).toBe("24h");
  });

  it("detects RTL direction and allows overrides", () => {
    expect(createSekarLocale("en-US").dir).toBe("ltr");
    expect(createSekarLocale("ar-EG").dir).toBe("rtl");
    expect(createSekarLocale("ar-EG", { dir: "ltr" }).dir).toBe("ltr");
  });

  it("falls back to en-US messages for unknown locales", () => {
    const fr = createSekarLocale("fr-FR");
    expect(fr.messages.common.close).toBe("Close");
    expect(fr.locale).toBe("fr-FR");
  });

  it("deep-merges message overrides and keeps the rest of the catalog", () => {
    const custom = createSekarLocale("id-ID", {
      messages: { dataTable: { noData: "Kosong" } },
    });
    expect(custom.messages.dataTable.noData).toBe("Kosong");
    expect(custom.messages.dataTable.searchPlaceholder).toBe("Cari…");
    expect(custom.messages.dataTable.showing(1, 2, 3)).toContain("Menampilkan");
  });
});

describe("SekarLocaleProvider", () => {
  it("wraps children with locale/dir metadata and provides context", () => {
    function Probe() {
      const locale = useSekarLocale();
      return (
        <span>
          {locale.locale}|{locale.messages.common.close}|{locale.dir}
        </span>
      );
    }
    render(
      <SekarLocaleProvider locale="id-ID">
        <Probe />
      </SekarLocaleProvider>,
    );
    const wrapper = document.querySelector("[data-sekar-locale]");
    expect(wrapper).toHaveAttribute("data-sekar-locale", "id-ID");
    expect(wrapper).toHaveAttribute("dir", "ltr");
    expect(wrapper).toHaveStyle({ display: "contents" });
    expect(screen.getByText("id-ID|Tutup|ltr")).toBeInTheDocument();
  });

  it("supports nested locale providers and RTL direction", () => {
    function Probe({ id }: { id: string }) {
      const locale = useSekarLocale();
      return (
        <span data-testid={id}>
          {locale.locale}:{locale.messages.common.close}:{locale.dir}
        </span>
      );
    }
    render(
      <SekarLocaleProvider locale="id-ID">
        <Probe id="outer" />
        <SekarLocaleProvider locale="ar-EG">
          <Probe id="inner" />
        </SekarLocaleProvider>
      </SekarLocaleProvider>,
    );
    expect(screen.getByTestId("outer")).toHaveTextContent("id-ID:Tutup:ltr");
    expect(screen.getByTestId("inner")).toHaveTextContent("ar-EG:Close:rtl");
  });

  it("returns English defaults when no provider is mounted", () => {
    function Probe() {
      const locale = useSekarLocale();
      return <span>{locale.messages.common.close}</span>;
    }
    render(<Probe />);
    expect(screen.getByText("Close")).toBeInTheDocument();
  });
});

const dataColumns: DataTableColumn<{ id: string; name: string }>[] = [
  { key: "name", header: "Nama", accessor: (row) => row.name },
];
const dataRows = [
  { id: "1", name: "Ani" },
  { id: "2", name: "Budi" },
  { id: "3", name: "Citra" },
];

describe("Components under id-ID", () => {
  it("DateInput uses Indonesian calendar labels and Monday week start", async () => {
    const user = userEvent.setup();
    render(
      <LocaleId>
        <DateInput aria-label="Tanggal" defaultValue="2026-12-15" />
      </LocaleId>,
    );
    const input = screen.getByLabelText("Tanggal");
    expect(input).toHaveValue("15/12/2026");
    await user.click(input);
    expect(screen.getByRole("dialog", { name: "Pilih tanggal" })).toBeInTheDocument();
    const headers = screen.getAllByRole("columnheader");
    expect(headers[0]).toHaveAccessibleName("Senin");
    expect(headers[0]).toHaveTextContent("Sen");
    expect(headers[6]).toHaveAccessibleName("Minggu");
    const day = screen.getByRole("button", { name: "15 Desember 2026" });
    expect(day).toHaveFocus();
    expect(screen.getByRole("button", { name: "Bulan sebelumnya" })).toBeInTheDocument();
  });

  it("TimeInput uses Jam/Menit listboxes", async () => {
    const user = userEvent.setup();
    render(
      <LocaleId>
        <TimeInput aria-label="Waktu" defaultValue="09:30" />
      </LocaleId>,
    );
    await user.click(screen.getByLabelText("Waktu"));
    expect(screen.getByRole("dialog", { name: "Pilih waktu" })).toBeInTheDocument();
    expect(screen.getByRole("listbox", { name: "Jam" })).toBeInTheDocument();
    expect(screen.getByRole("listbox", { name: "Menit" })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Pilih waktu")).toBeInTheDocument();
  });

  it("Pagination and DataTable use Indonesian labels", () => {
    render(
      <LocaleId>
        <Pagination page={1} totalPages={3} onPageChange={() => {}} />
        <DataTable
          columns={dataColumns}
          data={dataRows}
          rowKey={(row) => row.id}
          pageSize={2}
          searchable
        />
      </LocaleId>,
    );
    expect(
      screen.getAllByRole("navigation", { name: "Paginasi" }).length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByRole("button", { name: "Halaman sebelumnya" }).length).toBeGreaterThan(0);
    expect(screen.getByText("Menampilkan 1–2 dari 3 baris")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Cari…")).toBeInTheDocument();
    expect(screen.getByRole("searchbox", { name: "Cari tabel" })).toBeInTheDocument();
  });

  it("DataTable empty state is localized", () => {
    render(
      <LocaleId>
        <DataTable columns={dataColumns} data={[]} rowKey={(row) => row.id} />
      </LocaleId>,
    );
    expect(screen.getByText("Tidak ada data")).toBeInTheDocument();
  });

  it("Combobox placeholder and empty message are localized", async () => {
    const user = userEvent.setup();
    render(
      <LocaleId>
        <Combobox options={[]} aria-label="Buah" />
      </LocaleId>,
    );
    const input = screen.getByRole("combobox", { name: "Buah" });
    expect(input).toHaveAttribute("placeholder", "Cari…");
    await user.click(input);
    expect(screen.getByText("Tidak ada hasil")).toBeInTheDocument();
  });

  it("RichTextEditor toolbar labels are localized", () => {
    render(
      <LocaleId>
        <RichTextEditor />
      </LocaleId>,
    );
    expect(screen.getByRole("toolbar", { name: "Pemformatan teks" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tebal" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Editor teks kaya" })).toBeInTheDocument();
  });

  it("Dialog close label is localized", () => {
    render(
      <LocaleId>
        <Dialog open>
          <DialogContent>
            <DialogTitle>Judul</DialogTitle>
          </DialogContent>
        </Dialog>
      </LocaleId>,
    );
    expect(screen.getByRole("button", { name: "Tutup" })).toBeInTheDocument();
  });

  it("Carousel, FileUpload, Alert, Tabs and Spinner are localized", () => {
    render(
      <LocaleId>
        <Carousel controls="buttons">
          <CarouselContent>
            <CarouselItem>Slide</CarouselItem>
          </CarouselContent>
        </Carousel>
        <FileUpload />
        <Alert onClose={() => {}} title="Pesan" />
        <Tabs defaultValue="a">
          <TabsList>
            <TabsTrigger value="a">A</TabsTrigger>
          </TabsList>
        </Tabs>
        <Spinner />
      </LocaleId>,
    );
    expect(screen.getByRole("button", { name: "Slide sebelumnya" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pilih file" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tutup" })).toBeInTheDocument();
    expect(screen.getByRole("tablist")).toHaveAccessibleName("Tab");
    const spinners = screen.getAllByRole("status");
    expect(spinners.some((el) => el.getAttribute("aria-label") === "Memuat")).toBe(true);
  });

  it("Charts, MetricCard and CodeBlock use localized defaults", () => {
    render(
      <LocaleId>
        <BarChart data={[{ label: "Jan", value: 1 }]} />
        <MetricCard label="Pendapatan" value="100" trend="12%" />
        <CodeBlock code="const a = 1;" />
      </LocaleId>,
    );
    expect(screen.getByRole("group", { name: /Grafik batang/ })).toBeInTheDocument();
    expect(screen.getByText("Naik:")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Salin ke clipboard" })).toBeInTheDocument();
  });
});

describe("Prop overrides take precedence over locale", () => {
  it("component labels/messages override the locale catalog", () => {
    render(
      <LocaleId>
        <Pagination
          page={1}
          totalPages={2}
          onPageChange={() => {}}
          labels={{ previous: "Prev", next: "Next" }}
        />
        <FileUpload messages={{ button: "Upload" }} />
      </LocaleId>,
    );
    expect(screen.getByRole("button", { name: "Prev" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Upload" })).toBeInTheDocument();
  });
});
