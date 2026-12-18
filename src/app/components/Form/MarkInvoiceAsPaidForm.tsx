"use client";

import { useActionState } from "react";
import { markInvoiceAsPaidAction } from "@/actions/settlementActions";
import { SubmitBtn } from "./UI/SubmitBtn";
import { FormError } from "./UI/FormError";

type MarkInvoiceAsPaidFormProps = {
  invoiceId: number;
  ceremonyId: number;
};

export function MarkInvoiceAsPaidForm({
  invoiceId,
  ceremonyId,
}: MarkInvoiceAsPaidFormProps) {
  const action = markInvoiceAsPaidAction.bind(null, invoiceId, ceremonyId);

  const [state, formAction] = useActionState(action, {
    error: null,
  });

  return (
    <form action={formAction} className="mt-4 space-y-4">
      {state.error && <FormError>{state.error}</FormError>}

      <SubmitBtn>Oznacz jako opłaconą</SubmitBtn>
    </form>
  );
}
