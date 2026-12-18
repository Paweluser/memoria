"use client";

import { useActionState, useState } from "react";
import { Trash2 } from "lucide-react";
import { AppBtn } from "@/app/components/AppBtn";
import { Modal } from "@/app/components/Modal";
import { FormError } from "./UI/FormError";
import type { GeneralFormState } from "@/types/formTypes";

type ConfirmDeleteFormProps = {
  action: () => Promise<GeneralFormState>;
  title: string;
  iconTitle?: string;
};

export function ConfirmDeleteForm({
  action,
  title,
  iconTitle,
}: ConfirmDeleteFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [state, formAction, isPending] = useActionState(action, { errors: {} });

  return (
    <>
      {iconTitle ? (
        <button
          type="button"
          title={iconTitle}
          onClick={() => setIsOpen(true)}
          className="inline-flex cursor-pointer rounded p-1 hover:text-(--accent-color)"
        >
          <Trash2 className="size-5" />
        </button>
      ) : (
        <AppBtn onClick={() => setIsOpen(true)}>Usuń</AppBtn>
      )}

      {isOpen && (
        <Modal
          title={title}
          onClose={() => setIsOpen(false)}
          isPending={isPending}
        >
          <form action={formAction} className="space-y-4">
            {state.errors.general && (
              <div role="alert">
                <FormError>{state.errors.general[0]}</FormError>
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-4">
              <AppBtn
                disabled={isPending}
                onClick={() => setIsOpen(false)}
              >
                Anuluj
              </AppBtn>

              <button
                type="submit"
                disabled={isPending}
                className="cursor-pointer rounded-lg bg-(--second-color) px-6 py-3 text-(--main-color) transition-colors hover:bg-(--accent-color) disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isPending ? "Usuwanie..." : "Usuń"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
