"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../client";
import { queryKeys } from "./keys";

/** The questionnaire structure. Static per deployment, so cache it hard. */
export function useAssessmentPages() {
  return useQuery({
    queryKey: queryKeys.assessmentPages,
    queryFn: () => api.assessment.getPages(),
    staleTime: Infinity,
  });
}

/** The user's most recent result, or null if they've never taken it. */
export function useLatestAssessment(options?: { staleTime?: number; enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.assessmentLatest,
    queryFn: () => api.assessment.latest(),
    ...options,
  });
}

/** Score answers without persisting them. */
export function useComputeAssessment() {
  return useMutation({ mutationFn: api.assessment.compute });
}

export function useSaveAssessment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.assessment.save,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.assessmentLatest }),
  });
}
