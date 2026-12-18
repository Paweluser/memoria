import { ReactNode } from "react";

type DetailRowProps = {
  label: string;
  children: ReactNode;
};

export function DetailRow({ label, children }: DetailRowProps) {
  return (
    <p>
      <strong>{label}:</strong> {children}
    </p>
  );
}
