"use client";

import { useTranslations } from "next-intl";
import { useReducer, useState } from "react";
import { toast } from "sonner";
import type { ClientPage } from "@/lib/assessment/config";
import type { RiskGroupId } from "@/lib/assessment/risk-groups";
import { useSubmitAssessment } from "@/lib/api/hooks/assessment";
import type { AssessmentResult } from "@/lib/api/types";
import type { Respondent } from "@/lib/validation/respondent";
import { GreetingView } from "./GreetingView";
import { QuestionCard } from "./QuestionCard";
import { RESPONDENT_FORM_ID, RespondentForm } from "./RespondentForm";
import { ResultView } from "./ResultView";
import { RiskGroupView } from "./RiskGroupView";
import { StepShell } from "./StepShell";

type QuizState = {
  pageIdx: number;
  answers: Record<string, string[]>;
};

type QuizAction =
  | { type: "SET_ANSWER"; questionId: string; optionIds: string[] }
  | { type: "NEXT" }
  | { type: "PREV" }
  | { type: "RESET" };

function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case "SET_ANSWER":
      return { ...state, answers: { ...state.answers, [action.questionId]: action.optionIds } };
    case "NEXT":
      return { ...state, pageIdx: state.pageIdx + 1 };
    case "PREV":
      return { ...state, pageIdx: Math.max(0, state.pageIdx - 1) };
    case "RESET":
      return { pageIdx: 0, answers: {} };
  }
}

function isPageComplete(page: ClientPage, answers: Record<string, string[]>) {
  return page.questions.every((q) => (answers[q.id]?.length ?? 0) > 0);
}

// Two steps of the health worker's own before the questionnaire pages: who is
// being screened, and which risk group they belong to.
const LEAD_STEPS = 2;

type Phase = "greeting" | "respondent" | "riskGroup" | "quiz" | "submitting" | "result";

type Props = {
  pages: ClientPage[];
};

export function AssessmentWizard({ pages }: Props) {
  const t = useTranslations("assessment");
  const tPages = useTranslations("assessment.pages");
  const submitMutation = useSubmitAssessment();

  const [phase, setPhase] = useState<Phase>("greeting");
  const [respondent, setRespondent] = useState<Respondent | null>(null);
  const [riskGroup, setRiskGroup] = useState<RiskGroupId | null>(null);
  const [quiz, dispatch] = useReducer(quizReducer, { pageIdx: 0, answers: {} });
  const [result, setResult] = useState<AssessmentResult | null>(null);

  const totalSteps = LEAD_STEPS + pages.length;
  const currentPage = pages[quiz.pageIdx]!;
  const isLastPage = quiz.pageIdx === pages.length - 1;
  const canAdvance = isPageComplete(currentPage, quiz.answers);

  async function handleQuizNext() {
    if (!canAdvance || !respondent) return;
    if (!isLastPage) {
      dispatch({ type: "NEXT" });
      return;
    }

    setPhase("submitting");
    try {
      const answers = Object.entries(quiz.answers).map(([questionId, optionIds]) => ({
        questionId,
        optionIds,
      }));
      setResult(await submitMutation.mutateAsync({ respondent, answers }));
      setPhase("result");
    } catch {
      toast.error(t("wizard.incomplete"));
      setPhase("quiz");
    }
  }

  // Straight back to the form, not the greeting: the worker has a queue of
  // people in front of them and has already read the intro once.
  function handleNextPerson() {
    dispatch({ type: "RESET" });
    setResult(null);
    setRiskGroup(null);
    setRespondent(null);
    setPhase("respondent");
  }

  if (phase === "greeting") {
    return <GreetingView onStart={() => setPhase("respondent")} />;
  }

  if (phase === "respondent") {
    return (
      <StepShell
        stepLabel={t("respondent.step")}
        step={1}
        total={totalSteps}
        onBack={() => setPhase("greeting")}
        cta={{ label: t("wizard.next"), form: RESPONDENT_FORM_ID }}
      >
        <RespondentForm
          defaultValues={respondent ?? undefined}
          onSubmit={(values) => {
            setRespondent(values);
            setPhase("riskGroup");
          }}
        />
      </StepShell>
    );
  }

  if (phase === "riskGroup") {
    return (
      <StepShell
        stepLabel={t("riskGroups.step")}
        step={2}
        total={totalSteps}
        onBack={() => setPhase("respondent")}
        cta={{
          label: t("wizard.next"),
          disabled: riskGroup === null,
          onClick: () => setPhase("quiz"),
        }}
      >
        <RiskGroupView selected={riskGroup} onSelect={setRiskGroup} />
      </StepShell>
    );
  }

  if (phase === "submitting") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <span className="border-accent1 size-8 animate-spin rounded-full border-2 border-t-transparent" />
        <p className="text-font-cl2 text-sm">{t("wizard.submitting")}</p>
      </div>
    );
  }

  if (phase === "result" && result && respondent && riskGroup) {
    return (
      <ResultView
        result={result}
        respondent={respondent}
        riskGroup={riskGroup}
        onNext={handleNextPerson}
      />
    );
  }

  return (
    <StepShell
      stepLabel={tPages(`${currentPage.id}.title`)}
      step={LEAD_STEPS + quiz.pageIdx + 1}
      total={totalSteps}
      onBack={() => (quiz.pageIdx > 0 ? dispatch({ type: "PREV" }) : setPhase("riskGroup"))}
      cta={{
        label: isLastPage ? t("wizard.viewResults") : t("wizard.next"),
        disabled: !canAdvance,
        onClick: handleQuizNext,
      }}
    >
      {currentPage.questions.map((question) => (
        <QuestionCard
          key={question.id}
          question={question}
          selectedIds={quiz.answers[question.id] ?? []}
          onAnswer={(qid, ids) => dispatch({ type: "SET_ANSWER", questionId: qid, optionIds: ids })}
        />
      ))}
    </StepShell>
  );
}
