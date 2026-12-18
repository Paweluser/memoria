import type { InvoiceTableData } from "@/types/invoiceTypes";
import { invoiceStatuses } from "@/constants/InvoiceStatuses";
import { formatDate } from "@/utils/formatDate";
import { formatCurrency } from "@/utils/formatCurrency";
import { getInvoiceStatus } from "@/utils/getInvoiceStatus";

type InvoiceTableProps = {
  data: InvoiceTableData;
};

export function InvoiceTable({ data }: InvoiceTableProps) {
  return (
    <div className="mt-8 overflow-x-auto rounded-lg border border-(--table-border) shadow-sm">
      <table className="min-w-full text-left text-sm whitespace-nowrap lg:text-base">
        <thead className="border-b border-(--table-border) bg-(--table-header-bg)">
          <tr className="[&>th]:px-4 [&>th]:py-3">
            <th>Numer faktury</th>
            <th>Nabywca</th>
            <th>Zmarły</th>
            <th>Wystawiono</th>
            <th>Termin płatności</th>
            <th className="text-right">Kwota</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-(--table-border)">
          {data.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-4 py-6 text-center">
                Brak faktur do wyświetlenia.
              </td>
            </tr>
          ) : (
            data.map((invoice) => {
              const client = invoice.ceremony?.client;
              const deceased = invoice.ceremony?.deceased;
              const status = getInvoiceStatus(
                invoice.paymentStatus,
                invoice.dueDate,
              );

              return (
                <tr
                  key={invoice.id}
                  className="[&>td]:px-4 [&>td]:py-3"
                >
                  <td>{invoice.invoiceNumber}</td>

                  <td>
                    {client
                      ? client.companyName ||
                        `${client.firstName} ${client.lastName}`
                      : "Brak danych"}
                  </td>

                  <td>
                    {deceased
                      ? `${deceased.firstName} ${deceased.lastName}`
                      : "Brak danych"}
                  </td>

                  <td>{formatDate(invoice.issueDate)}</td>
                  <td>{formatDate(invoice.dueDate)}</td>

                  <td className="text-right tabular-nums">
                    {formatCurrency(invoice.totalAmount)}
                  </td>

                  <td>
                    {invoiceStatuses[status] ?? status}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
