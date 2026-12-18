import { ReactNode } from "react";

type DetailSectionProps = {
  title: string;
  children: ReactNode;
};

export function DetailSection({ title, children }: DetailSectionProps) {
  return (
    <section className="space-y-2 py-6">
      <h3 className="mb-4 text-xl font-medium">{title}</h3>
      {children}
    </section>
  );
}
