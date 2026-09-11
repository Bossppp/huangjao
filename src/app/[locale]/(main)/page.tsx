"use client";

import dynamic from "next/dynamic";
import { useAssessmentPages } from "@/lib/api/hooks/assessment";

function Spinner() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <span className="border-accent1 size-8 animate-spin rounded-full border-2 border-t-transparent" />
    </div>
  );
}

// Browser-only on purpose: the wizard seeds its state from sessionStorage in
// its initializers, which a server render could not do without the two
// disagreeing. Skipping prerender for the one interactive component costs
// nothing here — the page is a form, not content to index.
const AssessmentWizard = dynamic(
  () => import("./_components/AssessmentWizard").then((m) => m.AssessmentWizard),
  { ssr: false, loading: Spinner },
);

/** The whole app: one screening flow, starting at the greeting. */
export default function SurveyPage() {
  const { data, isLoading } = useAssessmentPages();
  const pages = data?.pages ?? [];

  if (isLoading) {
    return <Spinner />;
  }

  if (pages.length === 0) {
    return null;
  }

  return <AssessmentWizard pages={pages} />;
}
