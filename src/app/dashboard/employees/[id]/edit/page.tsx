import { notFound } from "next/navigation";
import { AccessDenied } from "@/app/components/AccessDenied";
import { PageHeader } from "@/app/components/DashboardLayout/PageHeader";
import { EmployeeForm } from "@/app/components/Form/EmployeeForm";
import { getEmployeeById } from "@/db/queries/employee";
import { requireUser } from "@/db/session";
import { hasRole } from "@/db/permissions";
import { parseId } from "@/utils/parseId";

type EditEmployeePageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditEmployeePage({ params }: EditEmployeePageProps) {
  const session = await requireUser();
  const canEditEmployee = await hasRole(session.userId, ["ADMIN"]);

  if (!canEditEmployee) {
    return (
      <AccessDenied
        message="Nie masz uprawnień do edytowania pracowników."
        backHref="/dashboard/employees"
        backLabel="Wróć do listy pracowników"
      />
    );
  }

  const { id } = await params;
  const employeeId = parseId(id);

  if (employeeId === null) {
    notFound();
  }

  const employee = await getEmployeeById(employeeId);

  if (!employee) {
    notFound();
  }

  return (
    <>
      <PageHeader title="Edytuj pracownika" />
      <EmployeeForm employee={employee} teams={[]} />
    </>
  );
}
