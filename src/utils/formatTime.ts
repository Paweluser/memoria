export function formatTime(
  value: string | null | undefined,
  fallback = "Nie podano",
) {
  return value ? value.slice(0, 5) : fallback;
}
