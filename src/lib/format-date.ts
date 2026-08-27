export function formatThaiDate(value: Date | string | null | undefined): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("th-TH-u-ca-buddhist", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatTransactionDate(date: Date): string {
  const whole = new Date(date);
  whole.setMilliseconds(0);
  return whole.toISOString();
}

export function ageFrom(dateOfBirth: Date | string | null | undefined): number | null {
  if (!dateOfBirth) return null;
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return null;

  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const monthsDiff = now.getMonth() - dob.getMonth();
  if (monthsDiff < 0 || (monthsDiff === 0 && now.getDate() < dob.getDate())) age -= 1;
  return age;
}
