"use client";

import { useAssessmentPages } from "@/lib/api/hooks/assessment";
import { AssessmentWizard } from "./_components/AssessmentWizard";

/** The whole app: one screening flow, starting at the greeting. */
export default function SurveyPage() {
  const { data, isLoading } = useAssessmentPages();
  const pages = data?.pages ?? [];

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <span className="border-accent1 size-8 animate-spin rounded-full border-2 border-t-transparent" />
      </div>
    );
  }

  if (pages.length === 0) {
    return null;
  }

  return <AssessmentWizard pages={pages} />;
}
