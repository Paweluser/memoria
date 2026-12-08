const currencyFormatter = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
});

export function formatCurrency(value: string) {
  return currencyFormatter.format(Number(value));
}
