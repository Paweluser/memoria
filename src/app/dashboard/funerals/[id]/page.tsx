import Link from "next/link";
import { notFound } from "next/navigation";
import { AppLink } from "@/app/components/AppLink";
import { PageHeader } from "@/app/components/DashboardLayout/PageHeader";
import { getCeremonyById } from "@/db/queries/ceremony";
import { requireUser } from "@/db/session";
import { hasRole } from "@/db/permissions";
import { ConfirmDeleteForm } from "@/app/components/Form/ConfirmDeleteForm";
import { deleteFuneralAction } from "@/actions/funeralActions";
import { AddEstimateItemForm } from "@/app/components/Form/AddEstimateItemForm";
import { CreateInvoiceForm } from "@/app/components/Form/CreateInvoiceForm";
import { getProducts } from "@/db/queries/product";
import { formatCurrency } from "@/utils/formatCurrency";
import { invoiceStatuses } from "@/constants/InvoiceStatuses";
import { MarkInvoiceAsPaidForm } from "@/app/components/Form/MarkInvoiceAsPaidForm";
import { getInvoiceStatus } from "@/utils/getInvoiceStatus";
import { parseId } from "@/utils/parseId";

type FuneralDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function FuneralDetailsPage({
  params,
}: FuneralDetailsPageProps) {
  const session = await requireUser();
  const canManageFuneral = await hasRole(session.userId, ["ADMIN", "MANAGER"]);

  const { id } = await params;
  const funeralId = parseId(id);

  if (funeralId === null) {
    notFound();
  }

  const funeral = await getCeremonyById(funeralId);

  if (!funeral) {
    notFound();
  }

  const products =
    canManageFuneral && !funeral.invoice
      ? await getProducts()
      : [];

  const invoiceStatus = funeral.invoice
    ? getInvoiceStatus(funeral.invoice.paymentStatus, funeral.invoice.dueDate)
    : "";

  const clientAddress = [
    funeral.client?.street,
    funeral.client?.houseNumber,
    funeral.client?.zipCode,
    funeral.client?.city,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <PageHeader
        title="Szczegóły pogrzebu"
        description={
          funeral.deceased
            ? `${funeral.deceased.firstName} ${funeral.deceased.lastName}`
            : "Brak danych zmarłego."
        }
      />

      <div className="wrap-break-word">
        <section className="space-y-2 border-b border-(--table-border) py-6">
          <h3 className="mb-4 text-xl font-medium">Zmarły</h3>
          {funeral.deceased ? (
            <>
              <p>
                <strong>Imię i nazwisko:</strong> {funeral.deceased.firstName}{" "}
                {funeral.deceased.lastName}
              </p>
              <p>
                <strong>Data urodzenia:</strong> {funeral.deceased.birthDate}
              </p>
              <p>
                <strong>Data śmierci:</strong> {funeral.deceased.deathDate}
              </p>
              <p>
                <strong>PESEL:</strong> {funeral.deceased.pesel}
              </p>
              <p>
                <strong>Ubezpieczenie:</strong>{" "}
                {funeral.deceased.insured ? "Tak" : "Nie"}
              </p>
            </>
          ) : (
            <p>Brak danych zmarłego.</p>
          )}
        </section>

        <section className="space-y-2 border-b border-(--table-border) py-6">
          <h3 className="mb-4 text-xl font-medium">Zleceniodawca</h3>
          {funeral.client ? (
            <>
              <p>
                <strong>Imię i nazwisko:</strong> {funeral.client.firstName}{" "}
                {funeral.client.lastName}
              </p>
              <p>
                <strong>Telefon:</strong> {funeral.client.phone}
              </p>
              <p>
                <strong>Adres:</strong> {clientAddress || "Nie podano"}
              </p>
              {funeral.client.companyName && (
                <p>
                  <strong>Firma:</strong> {funeral.client.companyName}
                </p>
              )}
              {funeral.client.nip && (
                <p>
                  <strong>NIP:</strong> {funeral.client.nip}
                </p>
              )}
            </>
          ) : (
            <p>Brak danych zleceniodawcy.</p>
          )}
        </section>

        <section className="space-y-2 border-b border-(--table-border) py-6">
          <h3 className="mb-4 text-xl font-medium">Ceremonia</h3>
          <p>
            <strong>Miasto:</strong> {funeral.city}
          </p>
          <p>
            <strong>Data:</strong> {funeral.funeralDate}
          </p>
          <p>
            <strong>Godzina ceremonii:</strong>{" "}
            {funeral.funeralTime?.slice(0, 5) || "Nie podano"}
          </p>
          <p>
            <strong>Wprowadzenie:</strong>{" "}
            {funeral.bringingInTime?.slice(0, 5) || "Nie podano"}
          </p>
          <p>
            <strong>Pożegnanie:</strong>{" "}
            {funeral.gatheringTime?.slice(0, 5) || "Nie podano"}
          </p>
          <p>
            <strong>Rodzaj pochówku:</strong> {funeral.burialType}
          </p>
          <p>
            <strong>Zespół:</strong>{" "}
            {funeral.team ? (
              <Link
                href={`/dashboard/teams/${funeral.team.id}`}
                className="underline hover:text-(--accent-color)"
              >
                {funeral.team.teamName}
              </Link>
            ) : (
              "Brak zespołu"
            )}
          </p>
        </section>

        <section className="space-y-2 py-6">
          <h3 className="mb-4 text-xl font-medium">Notatki</h3>
          <p className="whitespace-pre-wrap">
            {funeral.notes || "Brak notatek."}
          </p>
        </section>

        <section className="border-t border-(--table-border) py-6">
          <h3 className="mb-4 text-xl font-medium">Kosztorys</h3>

          {funeral.estimateItems.length === 0 ? (
            <p>Nie dodano jeszcze produktów ani usług.</p>
          ) : (
            <ul className="divide-y divide-(--table-border)">
              {funeral.estimateItems.map((item) => (
                <li key={item.id} className="py-3">
                  <p className="font-medium">
                    {item.product?.name ?? "Brak danych produktu"}
                  </p>
                  <p>
                    Ilość: {item.quantity}
                    {" · "}
                    Cena jednostkowa: {formatCurrency(item.purchasedPrice)}
                  </p>
                </li>
              ))}
            </ul>
          )}

          {canManageFuneral && !funeral.invoice && (
            <AddEstimateItemForm
              ceremonyId={funeral.id}
              products={products}
            />
          )}
        </section>

        <section className="border-t border-(--table-border) py-6">
          <h3 className="mb-4 text-xl font-medium">Faktura</h3>

          {funeral.invoice ? (
            <div className="space-y-2">
              <p>Numer: {funeral.invoice.invoiceNumber}</p>
              <p>
                Kwota: {formatCurrency(funeral.invoice.totalAmount)}
              </p>
              <p>
                Status:{" "}
                {invoiceStatuses[invoiceStatus] ?? invoiceStatus}
              </p>

              {canManageFuneral &&
                funeral.invoice.paymentStatus === "PENDING" && (
                  <MarkInvoiceAsPaidForm
                    invoiceId={funeral.invoice.id}
                    ceremonyId={funeral.id}
                  />
                )}
            </div>
          ) : canManageFuneral && funeral.estimateItems.length > 0 ? (
            <CreateInvoiceForm ceremonyId={funeral.id} />
          ) : (
            <p>Nie dodano faktury.</p>
          )}
        </section>
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-4">
        <AppLink href="/dashboard/funerals">Wróć do listy pogrzebów</AppLink>
        {canManageFuneral && (
          <ConfirmDeleteForm
            action={deleteFuneralAction.bind(null, funeral.id)}
            title="Czy na pewno chcesz usunąć dany pogrzeb?"
          />
        )}
      </div>
    </>
  );
}
