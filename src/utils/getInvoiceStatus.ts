export function getInvoiceStatus(paymentStatus: string, dueDate: string) {
  const today = new Date().toLocaleDateString("sv-SE", {
    timeZone: "Europe/Warsaw",
  });

  if (paymentStatus === "PENDING" && dueDate < today) {
    return "OVERDUE";
  }

  return paymentStatus;
}
