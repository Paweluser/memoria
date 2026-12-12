"use client";

import { useActionState } from "react";
import { addEstimateItemAction } from "@/actions/settlementActions";
import type { getProducts } from "@/db/queries/product";
import { formatCurrency } from "@/utils/formatCurrency";
import { Input } from "./UI/Input";
import { SubmitBtn } from "./UI/SubmitBtn";
import { FormError } from "./UI/FormError";

type AddEstimateItemFormProps = {
  ceremonyId: number;
  products: Awaited<ReturnType<typeof getProducts>>;
};

export function AddEstimateItemForm({
  ceremonyId,
  products,
}: AddEstimateItemFormProps) {
  const action = addEstimateItemAction.bind(null, ceremonyId);

  const [state, formAction, isPending] = useActionState(action, {
    error: null,
  });

  if (products.length === 0) {
    return <p>Najpierw uzupełnij katalog produktów i usług.</p>;
  }

  return (
    <form action={formAction} className="mt-4 space-y-4">
      {state.error && <FormError>{state.error}</FormError>}

      <div className="space-y-2">
        <label htmlFor="productId" className="block text-sm">
          Produkt lub usługa
        </label>

        <select
          id="productId"
          name="productId"
          defaultValue=""
          required
          disabled={isPending}
          className="w-full rounded-lg border px-4 py-3"
        >
          <option value="" disabled>
            Wybierz produkt lub usługę
          </option>

          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name} — {formatCurrency(product.defaultPrice)}
            </option>
          ))}
        </select>
      </div>

      <Input
        label="Ilość"
        inputAttribute="quantity"
        type="number"
        min={1}
        step={1}
        defaultValue={1}
        required
      />

      <SubmitBtn>Dodaj pozycję</SubmitBtn>
    </form>
  );
}
