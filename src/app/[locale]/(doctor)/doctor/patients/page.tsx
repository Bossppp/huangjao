import PatientListClient from "./_components/PatientListClient";
import { isPatientFilter } from "./_components/patient-status";

/**
 * Server component so we can read the `?filter=` deep-link from the dashboard
 * cards (Next 16 — searchParams is a Promise). The interactive state lives in
 * PatientListClient.
 */
export default async function PatientsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const { filter } = await searchParams;
  const initialFilter = isPatientFilter(filter) ? filter : "all";

  return <PatientListClient initialFilter={initialFilter} />;
}
