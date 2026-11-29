import { count } from "drizzle-orm";
import { db } from "../index";
import { invoices } from "../schema";

export async function getInvoices(page = 1, pageSize = 10) {
  const offset = (page - 1) * pageSize;

  const [data, [totalRecords]] = await Promise.all([
    db.query.invoices.findMany({
      limit: pageSize,
      offset,
      orderBy: (invoices, { desc }) => [
        desc(invoices.issueDate),
        desc(invoices.id),
      ],
      columns: {
        id: true,
        invoiceNumber: true,
        issueDate: true,
        dueDate: true,
        totalAmount: true,
        paymentStatus: true,
      },
      with: {
        ceremony: {
          columns: {
            id: true,
          },
          with: {
            client: {
              columns: {
                firstName: true,
                lastName: true,
                companyName: true,
              },
            },
            deceased: {
              columns: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    }),
    db.select({ value: count() }).from(invoices),
  ]);

  const totalPages = Math.ceil(totalRecords.value / pageSize);

  return { data, totalPages };
}
