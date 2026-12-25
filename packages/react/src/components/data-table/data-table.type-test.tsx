/**
 * Compile-time regression tests for the public `DataTable` generic API.
 *
 * This file is checked by `tsc` through `bun run typecheck` (it is not bundled
 * into the published package). It ensures both TypeScript `interface` and type
 * alias rows are accepted, column/renderer callbacks infer the row type, and
 * invalid property access is rejected.
 */
import {
  DataTable,
  type DataTableColumn,
  type DataTableFilter,
} from "./data-table";

interface User {
  id: string;
  name: string;
  email: string;
  active: boolean;
}

type Product = {
  id: string;
  name: string;
  price: number;
};

const userColumns: DataTableColumn<User>[] = [
  { key: "name", header: "Name", accessor: (user) => user.name },
  { key: "email", header: "Email", accessor: (user) => user.email },
  {
    key: "active",
    header: "Active",
    accessor: (user) => (user.active ? "Active" : "Inactive"),
    render: (user) => <span>{user.name}</span>,
  },
];

const userFilters: DataTableFilter<User>[] = [
  {
    key: "active",
    label: "Status",
    match: (user, value) => String(user.active) === value,
  },
];

/** `interface` rows (no index signature) must be accepted. */
export function InterfaceDataTable({ users }: { users: User[] }) {
  return (
    <DataTable
      columns={userColumns}
      data={users}
      filters={userFilters}
      rowKey={(user) => user.id}
      searchable
      selectable
      onRowClick={(user) => {
        const _email: string = user.email;
        void _email;
      }}
      onSelectionChange={(rows) => {
        const _rows: User[] = rows;
        void _rows;
      }}
    />
  );
}

/** Type alias rows must be accepted. */
export function AliasDataTable({ products }: { products: Product[] }) {
  const columns: DataTableColumn<Product>[] = [
    { key: "name", header: "Name", accessor: (product) => product.name },
    {
      key: "price",
      header: "Price",
      accessor: (product) => product.price,
      align: "right",
      render: (product) => product.price.toFixed(2),
    },
  ];

  return <DataTable columns={columns} data={products} rowKey={(product) => product.id} />;
}

/** Inline columns infer the row type from `data`. */
export function InlineColumnsDataTable({ products }: { products: Product[] }) {
  return (
    <DataTable
      data={products}
      columns={[
        {
          key: "name",
          header: "Name",
          accessor: (product) => {
            const _name: string = product.name;
            return _name;
          },
          render: (product) => <strong>{product.name}</strong>,
        },
      ]}
    />
  );
}

/** Callbacks keep the exact row type (no widening to `object`/`unknown`). */
export function PreservesRowTypeInCallbacks({ products }: { products: Product[] }) {
  const columns: DataTableColumn<Product>[] = [
    { key: "name", header: "Name", accessor: (product) => product.name },
  ];

  return (
    <DataTable
      columns={columns}
      data={products}
      rowKey={(product) => {
        const _id: string = product.id;
        return _id;
      }}
      onSelectionChange={(rows) => {
        const _price: number | undefined = rows[0]?.price;
        void _price;
      }}
    />
  );
}

/** Accessing a property that does not exist on the row type is rejected. */
export function RejectsUnknownProperty({ users }: { users: User[] }) {
  return (
    <DataTable
      data={users}
      columns={[
        {
          key: "name",
          header: "Name",
          // @ts-expect-error -- `nickname` does not exist on User
          accessor: (user) => user.nickname,
        },
      ]}
    />
  );
}

/** Invalid property access in a typed renderer is rejected. */
export function RejectsInvalidRenderer({ products }: { products: Product[] }) {
  const columns: DataTableColumn<Product>[] = [
    {
      key: "name",
      header: "Name",
      // @ts-expect-error -- `sku` does not exist on Product
      render: (product) => product.sku,
    },
  ];

  return <DataTable columns={columns} data={products} />;
}

/** The accessor contract (`string | number`) is enforced. */
export function RejectsNonScalarAccessor({ users }: { users: User[] }) {
  return (
    <DataTable
      data={users}
      columns={[
        {
          key: "active",
          header: "Active",
          // @ts-expect-error -- accessor must return string | number
          accessor: (user) => user.active,
        },
      ]}
    />
  );
}

/** Columns typed for one row shape cannot receive another row shape. */
export function RejectsMismatchedRows({
  users,
  products,
}: {
  users: User[];
  products: Product[];
}) {
  const columns: DataTableColumn<User>[] = [
    { key: "name", header: "Name", accessor: (user) => user.name },
  ];
  void users;
  // @ts-expect-error -- Product[] is not assignable to User[]
  const _mismatch = <DataTable columns={columns} data={products} />;
  void _mismatch;
}
