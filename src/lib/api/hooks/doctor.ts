"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "../client";
import type { PatientFilter } from "../types";
import { queryKeys } from "./keys";

export function useDoctorMe(options?: { staleTime?: number }) {
  return useQuery({
    queryKey: queryKeys.doctorMe,
    queryFn: () => api.doctor.me(),
    ...options,
  });
}

export function useDashboardStats(options?: { staleTime?: number }) {
  return useQuery({
    queryKey: queryKeys.dashboardStats,
    queryFn: () => api.doctor.dashboardStats(),
    ...options,
  });
}

export function useDoctorPatients(
  input: { filter: PatientFilter; search: string },
  options?: { placeholderData?: <T>(previous: T) => T },
) {
  return useQuery({
    queryKey: queryKeys.doctorPatients(input.filter, input.search),
    queryFn: () => api.doctor.patients({ filter: input.filter, search: input.search }),
    ...options,
  });
}

/** The hospital behind the "call the hospital" action on the result screen. */
export function useHospital() {
  return useQuery({
    queryKey: queryKeys.hospital,
    queryFn: () => api.doctor.hospital(),
    staleTime: Infinity,
  });
}
