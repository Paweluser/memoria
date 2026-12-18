type Person = {
  firstName: string;
  lastName: string;
};

export function formatFullName(
  person: Person | null | undefined,
  fallback = "Brak",
) {
  return person ? `${person.firstName} ${person.lastName}` : fallback;
}
