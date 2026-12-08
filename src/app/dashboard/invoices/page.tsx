import { PageHeader } from "@/app/components/DashboardLayout/PageHeader";
import { Pagination } from "@/app/components/Pagination";
import { InvoiceTable } from "@/app/components/Tables/InvoiceTable";
import { getInvoices } from "@/db/queries/invoice";
import { requireUser } from "@/db/session";

type InvoicesPageProps = {
  searchParams: Promise<{ page?: string }>;
};

export default async function InvoicesPage({
  searchParams,
}: InvoicesPageProps) {
  await requireUser();

  const { page } = await searchParams;
  const requestedPage = Number(page);

  const currentPage =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

  const { data, totalPages } = await getInvoices(currentPage);

  return (
    <>
      <PageHeader
        title="Faktury"
        description="Lista faktur powiązanych z pogrzebami."
      />

      <InvoiceTable data={data} />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
      />
    </>
  );
}
