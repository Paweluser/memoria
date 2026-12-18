"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/db/session";
import { hasRole } from "@/db/permissions";
import { addEstimateItem } from "@/db/queries/estimate";
import { createInvoice, markInvoiceAsPaid } from "@/db/queries/invoice";
import {
  estimateItemSchema,
  invoiceSchema,
} from "@/db/validations/settlementSchema";

type SettlementFormState = {
  error: string | null;
};

export async function addEstimateItemAction(
  ceremonyId: number,
  prevState: SettlementFormState,
  formData: FormData,
): Promise<SettlementFormState> {
  const session = await requireUser();

  try {
    const canManage = await hasRole(session.userId, ["ADMIN", "MANAGER"]);

    if (!canManage) {
      return { error: "Nie masz uprawnień do zmiany kosztorysu." };
    }

    const validated = estimateItemSchema.safeParse({
      productId: Number(formData.get("productId")),
      quantity: Number(formData.get("quantity")),
    });

    if (!validated.success) {
      return { error: validated.error.issues[0].message };
    }

    const result = await addEstimateItem(
      ceremonyId,
      validated.data.productId,
      validated.data.quantity,
    );

    if (result.error) {
      return { error: result.error };
    }
  } catch (error) {
    console.error("Błąd podczas dodawania pozycji kosztorysu:", error);
    return { error: "Nie udało się dodać pozycji kosztorysu." };
  }

  revalidatePath(`/dashboard/funerals/${ceremonyId}`);

  return { error: null };
}

export async function createInvoiceAction(
  ceremonyId: number,
  prevState: SettlementFormState,
  formData: FormData,
): Promise<SettlementFormState> {
  const session = await requireUser();

  try {
    const canManage = await hasRole(session.userId, ["ADMIN", "MANAGER"]);

    if (!canManage) {
      return { error: "Nie masz uprawnień do dodawania faktur." };
    }

    const validated = invoiceSchema.safeParse(
      Object.fromEntries(formData.entries()),
    );

    if (!validated.success) {
      return { error: validated.error.issues[0].message };
    }

    const result = await createInvoice(ceremonyId, validated.data);

    if (result.error) {
      return { error: result.error };
    }
  } catch (error) {
    console.error("Błąd podczas dodawania faktury:", error);
    return {
      error: "Nie udało się dodać faktury. Sprawdź również, czy jej numer jest unikalny.",
    };
  }

  revalidatePath(`/dashboard/funerals/${ceremonyId}`);
  revalidatePath("/dashboard/invoices");

  return { error: null };
}

export async function markInvoiceAsPaidAction(
  invoiceId: number,
  ceremonyId: number,
): Promise<SettlementFormState> {
  const session = await requireUser();

  try {
    const canManage = await hasRole(session.userId, ["ADMIN", "MANAGER"]);

    if (!canManage) {
      return { error: "Nie masz uprawnień do zmiany statusu faktury." };
    }

    const result = await markInvoiceAsPaid(invoiceId);

    if (result.error) {
      return { error: result.error };
    }
  } catch (error) {
    console.error("Błąd podczas zmiany statusu faktury:", error);
    return { error: "Nie udało się oznaczyć faktury jako opłaconej." };
  }

  revalidatePath(`/dashboard/funerals/${ceremonyId}`);
  revalidatePath("/dashboard/invoices");

  return { error: null };
}
