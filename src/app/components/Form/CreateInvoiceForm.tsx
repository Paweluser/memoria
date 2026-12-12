"use client";

import { useActionState } from "react";
import { createInvoiceAction } from "@/actions/settlementActions";
import { Input } from "./UI/Input";
import { SubmitBtn } from "./UI/SubmitBtn";
import { FormError } from "./UI/FormError";

type CreateInvoiceFormProps = {
  ceremonyId: number;
};

export function CreateInvoiceForm({
  ceremonyId,
}: CreateInvoiceFormProps) {
  const action = createInvoiceAction.bind(null, ceremonyId);

  const [state, formAction] = useActionState(action, {
    error: null,
  });

  return (
    <form action={formAction} className="mt-4 space-y-4">
      {state.error && <FormError>{state.error}</FormError>}

      <Input
        label="Numer faktury"
        inputAttribute="invoiceNumber"
        type="text"
        maxLength={50}
        required
      />

      <Input
        label="Data wystawienia"
        inputAttribute="issueDate"
        type="date"
        required
      />

      <Input
        label="Termin płatności"
        inputAttribute="dueDate"
        type="date"
        required
      />

      <SubmitBtn>Zapisz fakturę</SubmitBtn>
    </form>
  );
}
