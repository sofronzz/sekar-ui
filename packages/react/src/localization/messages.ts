/** Calendar data used by date/time components. */
export interface SekarCalendarMessages {
  /** Full month names, January..December. */
  months: readonly string[];
  /** Short weekday names, Sunday..Saturday (0..6). */
  weekdaysShort: readonly string[];
  /** Long weekday names, Sunday..Saturday (0..6). */
  weekdaysLong: readonly string[];
  /** First day of the week (0 = Sunday, 1 = Monday, …). */
  firstDayOfWeek: number;
  /** Preferred clock format. */
  timeFormat: "12h" | "24h";
}

/** DataTable localized strings (placeholders: `{label}` etc. are functions). */
export interface SekarDataTableMessages {
  noData: string;
  searchPlaceholder: string;
  resetFilters: string;
  selectAll: string;
  selectRow: string;
  showing: (from: number, to: number, total: number) => string;
  zeroData: string;
  rows: string;
  pageSizeAria: string;
  searchAria: string;
  all: (label: string) => string;
  filterAria: (label: string) => string;
  columns: string;
  resizeColumn: (label: string) => string;
  expandRow: string;
  collapseRow: string;
}

/** RichTextEditor localized toolbar/panel strings. */
export interface SekarRichTextMessages {
  label: string;
  toolbar: string;
  bold: string;
  italic: string;
  underline: string;
  strikethrough: string;
  heading2: string;
  heading3: string;
  bulletList: string;
  numberedList: string;
  quote: string;
  codeBlock: string;
  insertLink: string;
  clearFormatting: string;
  undo: string;
  redo: string;
  linkUrl: string;
  apply: string;
  cancel: string;
  invalidUrl: string;
}

/** FileUpload localized strings (placeholders: `{name}`, `{max}`, `{maxFiles}`). */
export interface SekarFileUploadMessages {
  dropzone: string;
  button: string;
  hint: string;
  remove: string;
  tooLarge: string;
  invalidType: string;
  maxFiles: string;
  fileBadge: string;
}

/** Chart default labels. */
export interface SekarChartMessages {
  area: string;
  line: string;
  bar: string;
  horizontalBar: string;
  stackedBar: string;
  donut: string;
  sparkline: string;
  total: string;
}

/** Full message catalog for one locale. */
export interface SekarMessages {
  common: {
    close: string;
    loading: string;
  };
  breadcrumb: {
    label: string;
    more: string;
  };
  avatar: {
    more: (count: number) => string;
  };
  commandPalette: {
    label: string;
    placeholder: string;
    empty: string;
  };
  treeView: {
    label: string;
  };
  resizable: {
    handle: string;
  };
  calendar: SekarCalendarMessages;
  combobox: {
    placeholder: string;
    empty: string;
  };
  dateInput: {
    placeholder: string;
    dialog: string;
    previousMonth: string;
    nextMonth: string;
  };
  timeInput: {
    placeholder: string;
    dialog: string;
    hour: string;
    minute: string;
  };
  pagination: {
    navigation: string;
    previous: string;
    next: string;
  };
  toast: {
    notifications: string;
    dismiss: string;
  };
  dataTable: SekarDataTableMessages;
  richTextEditor: SekarRichTextMessages;
  fileUpload: SekarFileUploadMessages;
  chart: SekarChartMessages;
  carousel: {
    previous: string;
    next: string;
    goTo: string;
  };
  tabs: {
    label: string;
  };
  metricCard: {
    up: string;
    down: string;
  };
  codeBlock: {
    copy: string;
    copied: string;
    copyAria: string;
  };
}

/** English (US) messages. */
export const enUS: SekarMessages = {
  common: {
    close: "Close",
    loading: "Loading",
  },
  breadcrumb: {
    label: "Breadcrumb",
    more: "More",
  },
  avatar: {
    more: (count) => `+${count} more`,
  },
  commandPalette: {
    label: "Command palette",
    placeholder: "Type a command…",
    empty: "No commands found",
  },
  treeView: {
    label: "Tree",
  },
  resizable: {
    handle: "Resize panels",
  },
  calendar: {
    months: [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ],
    weekdaysShort: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    weekdaysLong: [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ],
    firstDayOfWeek: 0,
    timeFormat: "12h",
  },
  combobox: {
    placeholder: "Search…",
    empty: "No results",
  },
  dateInput: {
    placeholder: "Select date",
    dialog: "Select date",
    previousMonth: "Previous month",
    nextMonth: "Next month",
  },
  timeInput: {
    placeholder: "Select time",
    dialog: "Select time",
    hour: "Hour",
    minute: "Minute",
  },
  pagination: {
    navigation: "Pagination",
    previous: "Previous page",
    next: "Next page",
  },
  toast: {
    notifications: "Notifications",
    dismiss: "Dismiss notification",
  },
  dataTable: {
    noData: "No data",
    searchPlaceholder: "Search…",
    resetFilters: "Reset filters",
    selectAll: "Select all rows on this page",
    selectRow: "Select row",
    showing: (from, to, total) => `Showing ${from}–${to} of ${total} rows`,
    zeroData: "0 rows",
    rows: "Rows",
    pageSizeAria: "Rows per page",
    searchAria: "Search table",
    all: (label) => `All ${label}`,
    filterAria: (label) => `Filter ${label}`,
    columns: "Columns",
    resizeColumn: (label) => `Resize ${label}`,
    expandRow: "Expand row",
    collapseRow: "Collapse row",
  },
  richTextEditor: {
    label: "Rich text editor",
    toolbar: "Text formatting",
    bold: "Bold",
    italic: "Italic",
    underline: "Underline",
    strikethrough: "Strikethrough",
    heading2: "Heading 2",
    heading3: "Heading 3",
    bulletList: "Bullet list",
    numberedList: "Numbered list",
    quote: "Quote",
    codeBlock: "Code block",
    insertLink: "Insert link",
    clearFormatting: "Clear formatting",
    undo: "Undo",
    redo: "Redo",
    linkUrl: "Link URL",
    apply: "Apply",
    cancel: "Cancel",
    invalidUrl: "Enter a valid URL (http, https, mailto, or tel).",
  },
  fileUpload: {
    dropzone: "Drag & drop files here or",
    button: "Choose file",
    hint: "Click or drag files to upload",
    remove: "Remove file",
    tooLarge: "{name} is larger than {max} MB",
    invalidType: "{name} is not an accepted file type",
    maxFiles: "You can add at most {maxFiles} files",
    fileBadge: "FILE",
  },
  chart: {
    area: "Area chart",
    line: "Line chart",
    bar: "Bar chart",
    horizontalBar: "Horizontal bar chart",
    stackedBar: "Stacked bar chart",
    donut: "Donut chart",
    sparkline: "Sparkline",
    total: "Total",
  },
  carousel: {
    previous: "Previous slide",
    next: "Next slide",
    goTo: "Go to slide",
  },
  tabs: {
    label: "Tabs",
  },
  metricCard: {
    up: "Up",
    down: "Down",
  },
  codeBlock: {
    copy: "Copy",
    copied: "Copied!",
    copyAria: "Copy to clipboard",
  },
};

/** Indonesian messages. */
export const idID: SekarMessages = {
  common: {
    close: "Tutup",
    loading: "Memuat",
  },
  breadcrumb: {
    label: "Breadcrumb",
    more: "Lainnya",
  },
  avatar: {
    more: (count) => `+${count} lainnya`,
  },
  commandPalette: {
    label: "Palet perintah",
    placeholder: "Ketik perintah…",
    empty: "Tidak ada perintah",
  },
  treeView: {
    label: "Struktur pohon",
  },
  resizable: {
    handle: "Ubah ukuran panel",
  },
  calendar: {
    months: [
      "Januari",
      "Februari",
      "Maret",
      "April",
      "Mei",
      "Juni",
      "Juli",
      "Agustus",
      "September",
      "Oktober",
      "November",
      "Desember",
    ],
    weekdaysShort: ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"],
    weekdaysLong: ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"],
    firstDayOfWeek: 1,
    timeFormat: "24h",
  },
  combobox: {
    placeholder: "Cari…",
    empty: "Tidak ada hasil",
  },
  dateInput: {
    placeholder: "Pilih tanggal",
    dialog: "Pilih tanggal",
    previousMonth: "Bulan sebelumnya",
    nextMonth: "Bulan berikutnya",
  },
  timeInput: {
    placeholder: "Pilih waktu",
    dialog: "Pilih waktu",
    hour: "Jam",
    minute: "Menit",
  },
  pagination: {
    navigation: "Paginasi",
    previous: "Halaman sebelumnya",
    next: "Halaman berikutnya",
  },
  toast: {
    notifications: "Notifikasi",
    dismiss: "Tutup notifikasi",
  },
  dataTable: {
    noData: "Tidak ada data",
    searchPlaceholder: "Cari…",
    resetFilters: "Reset filter",
    selectAll: "Pilih semua baris di halaman ini",
    selectRow: "Pilih baris",
    showing: (from, to, total) => `Menampilkan ${from}–${to} dari ${total} baris`,
    zeroData: "0 baris",
    rows: "Baris",
    pageSizeAria: "Baris per halaman",
    searchAria: "Cari tabel",
    all: (label) => `Semua ${label}`,
    filterAria: (label) => `Filter ${label}`,
    columns: "Kolom",
    resizeColumn: (label) => `Ubah ukuran ${label}`,
    expandRow: "Perluas baris",
    collapseRow: "Tutup baris",
  },
  richTextEditor: {
    label: "Editor teks kaya",
    toolbar: "Pemformatan teks",
    bold: "Tebal",
    italic: "Miring",
    underline: "Garis bawah",
    strikethrough: "Coret",
    heading2: "Judul 2",
    heading3: "Judul 3",
    bulletList: "Daftar poin",
    numberedList: "Daftar bernomor",
    quote: "Kutipan",
    codeBlock: "Blok kode",
    insertLink: "Sisipkan tautan",
    clearFormatting: "Hapus format",
    undo: "Urungkan",
    redo: "Ulangi",
    linkUrl: "URL tautan",
    apply: "Terapkan",
    cancel: "Batal",
    invalidUrl: "Masukkan URL yang valid (http, https, mailto, atau tel).",
  },
  fileUpload: {
    dropzone: "Seret & lepas file di sini atau",
    button: "Pilih file",
    hint: "Klik atau seret file untuk mengunggah",
    remove: "Hapus file",
    tooLarge: "{name} lebih besar dari {max} MB",
    invalidType: "{name} bukan tipe file yang diterima",
    maxFiles: "Maksimal {maxFiles} file",
    fileBadge: "FILE",
  },
  chart: {
    area: "Grafik area",
    line: "Grafik garis",
    bar: "Grafik batang",
    horizontalBar: "Grafik batang horizontal",
    stackedBar: "Grafik batang bertumpuk",
    donut: "Grafik donat",
    sparkline: "Sparkline",
    total: "Total",
  },
  carousel: {
    previous: "Slide sebelumnya",
    next: "Slide berikutnya",
    goTo: "Ke slide",
  },
  tabs: {
    label: "Tab",
  },
  metricCard: {
    up: "Naik",
    down: "Turun",
  },
  codeBlock: {
    copy: "Salin",
    copied: "Tersalin!",
    copyAria: "Salin ke clipboard",
  },
};
