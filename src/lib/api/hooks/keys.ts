/** Query keys, in one place so invalidation never guesses. */
export const queryKeys = {
  me: ["auth", "me"] as const,
  assessmentPages: ["assessment", "pages"] as const,
  assessmentLatest: ["assessment", "latest"] as const,
  doctorMe: ["doctor", "me"] as const,
  dashboardStats: ["doctor", "dashboard-stats"] as const,
  hospital: ["doctor", "hospital"] as const,
  doctorPatients: (filter: string, search: string) =>
    ["doctor", "patients", filter, search] as const,
};
