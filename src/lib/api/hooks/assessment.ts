"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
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

/** Score and transmit a finished screening. Nothing is cached — each person
 *  screened is a one-off, so there is nothing to invalidate afterwards. */
export function useSubmitAssessment() {
  return useMutation({ mutationFn: api.assessment.submit });
}
