import { AppLink } from "@/app/components/AppLink";
import { PageHeader } from "@/app/components/DashboardLayout/PageHeader";

export default function DashboardNotFound() {
  return (
    <>
      <PageHeader
        title="Nie znaleziono"
        description="Szukany element nie istnieje lub został usunięty."
      />

      <div className="flex justify-center">
        <AppLink href="/dashboard">Wróć do panelu głównego</AppLink>
      </div>
    </>
  );
}
