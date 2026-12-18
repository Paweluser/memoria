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
import { DetailSection } from "@/app/components/Details/DetailSection";
import { DetailRow } from "@/app/components/Details/DetailRow";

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

      <div className="divide-y divide-(--table-border) wrap-break-word">
        <DetailSection title="Zmarły">
          {funeral.deceased ? (
            <>
              <DetailRow label="Imię i nazwisko">
                {funeral.deceased.firstName} {funeral.deceased.lastName}
              </DetailRow>
              <DetailRow label="Data urodzenia">
                {funeral.deceased.birthDate}
              </DetailRow>
              <DetailRow label="Data śmierci">
                {funeral.deceased.deathDate}
              </DetailRow>
              <DetailRow label="PESEL">{funeral.deceased.pesel}</DetailRow>
              <DetailRow label="Ubezpieczenie">
                {funeral.deceased.insured ? "Tak" : "Nie"}
              </DetailRow>
            </>
          ) : (
            <p>Brak danych zmarłego.</p>
          )}
        </DetailSection>

        <DetailSection title="Zleceniodawca">
          {funeral.client ? (
            <>
              <DetailRow label="Imię i nazwisko">
                {funeral.client.firstName} {funeral.client.lastName}
              </DetailRow>
              <DetailRow label="Telefon">{funeral.client.phone}</DetailRow>
              <DetailRow label="Adres">{clientAddress || "Nie podano"}</DetailRow>
              {funeral.client.companyName && (
                <DetailRow label="Firma">{funeral.client.companyName}</DetailRow>
              )}
              {funeral.client.nip && (
                <DetailRow label="NIP">{funeral.client.nip}</DetailRow>
              )}
            </>
          ) : (
            <p>Brak danych zleceniodawcy.</p>
          )}
        </DetailSection>

        <DetailSection title="Ceremonia">
          <DetailRow label="Miasto">{funeral.city}</DetailRow>
          <DetailRow label="Data">{funeral.funeralDate}</DetailRow>
          <DetailRow label="Godzina ceremonii">
            {funeral.funeralTime?.slice(0, 5) || "Nie podano"}
          </DetailRow>
          <DetailRow label="Wprowadzenie">
            {funeral.bringingInTime?.slice(0, 5) || "Nie podano"}
          </DetailRow>
          <DetailRow label="Pożegnanie">
            {funeral.gatheringTime?.slice(0, 5) || "Nie podano"}
          </DetailRow>
          <DetailRow label="Rodzaj pochówku">{funeral.burialType}</DetailRow>
          <DetailRow label="Zespół">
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
          </DetailRow>
        </DetailSection>

        <DetailSection title="Notatki">
          <p className="whitespace-pre-wrap">
            {funeral.notes || "Brak notatek."}
          </p>
        </DetailSection>

        <DetailSection title="Kosztorys">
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
        </DetailSection>

        <DetailSection title="Faktura">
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
        </DetailSection>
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
