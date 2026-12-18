import { and, count, eq, sql } from "drizzle-orm";
import { db } from "../index";
import { ceremonies, estimateItems, invoices } from "../schema";
import type { InvoiceInput } from "@/db/validations/settlementSchema";

export async function createInvoice(
  ceremonyId: number,
  data: InvoiceInput,
) {
  return db.transaction(async (tx) => {
    const [funeral] = await tx
      .select({
        id: ceremonies.id,
        clientId: ceremonies.clientId,
      })
      .from(ceremonies)
      .where(eq(ceremonies.id, ceremonyId))
      .for("update");

    if (!funeral) {
      return { error: "Pogrzeb nie istnieje." };
    }

    if (funeral.clientId === null) {
      return { error: "Uzupełnij dane zleceniodawcy." };
    }

    const existingInvoice = await tx.query.invoices.findFirst({
      where: eq(invoices.ceremonyId, ceremonyId),
      columns: { id: true },
    });

    if (existingInvoice) {
      return { error: "Ten pogrzeb ma już fakturę." };
    }

    const [summary] = await tx
      .select({
        total: sql<string | null>`
          sum(
            ${estimateItems.purchasedPrice} * ${estimateItems.quantity}
          )::text
        `,
      })
      .from(estimateItems)
      .where(eq(estimateItems.ceremonyId, ceremonyId));

    if (summary.total === null) {
      return { error: "Najpierw dodaj pozycje kosztorysu." };
    }

    await tx.insert(invoices).values({
      ...data,
      ceremonyId,
      totalAmount: summary.total,
      paymentStatus: "PENDING",
    });

    return { error: null };
  });
}

export async function markInvoiceAsPaid(invoiceId: number) {
  const [updated] = await db
    .update(invoices)
    .set({ paymentStatus: "PAID" })
    .where(
      and(
        eq(invoices.id, invoiceId),
        eq(invoices.paymentStatus, "PENDING"),
      ),
    )
    .returning({ id: invoices.id });

  if (!updated) {
    return { error: "Faktura nie istnieje lub jest już opłacona." };
  }

  return { error: null };
}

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
