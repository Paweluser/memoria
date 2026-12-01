import type { getInvoices } from "@/db/queries/invoice";

export type InvoiceTableData = Awaited<
  ReturnType<typeof getInvoices>
>["data"];
