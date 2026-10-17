"use client";

import { useTranslations } from "next-intl";
import { useEffect, useReducer, useState } from "react";
import { toast } from "sonner";
import type { ClientPage } from "@/lib/assessment/config";
import { computeVerdict } from "@/lib/assessment/engine";
import type { RiskGroupId } from "@/lib/assessment/risk-groups";
import { rememberAreas } from "@/lib/address/recent";
import {
  clearWizardSession,
  readWizardSession,
  writeWizardSession,
  type WizardSnapshot,
} from "@/lib/assessment/wizard-session";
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

type WizardState = {
  phase: Phase;
  respondent: Respondent | null;
  riskGroups: RiskGroupId[];
  quiz: QuizState;
  result: AssessmentResult | null;
};

function toAnswerList(answers: Record<string, string[]>) {
  return Object.entries(answers).map(([questionId, optionIds]) => ({ questionId, optionIds }));
}

/**
 * Where to pick up after a remount. Mostly "where we were", with two cases
 * that need care:
 *
 * - "submitting" means the transaction was already fired — `fetch` does not
 *   stop because a component unmounted — but its response went to a
 *   component that no longer exists. Re-sending would create a duplicate
 *   record, so the verdict is recomputed here (scoring is local and pure)
 *   and the worker lands on the result as if nothing happened.
 * - "result" with nothing to show has nowhere to go but the start.
 */
function restore(saved: WizardSnapshot | null, pages: ClientPage[]): WizardState {
  if (!saved) {
    return {
      phase: "greeting",
      respondent: null,
      riskGroups: [],
      quiz: { pageIdx: 0, answers: {} },
      result: null,
    };
  }
  // Clamped in case the questionnaire got shorter between builds.
  const quiz = { ...saved.quiz, pageIdx: Math.min(saved.quiz.pageIdx, pages.length - 1) };

  if (saved.phase === "submitting") {
    const result = { ...computeVerdict(toAnswerList(quiz.answers)), submittedAt: new Date() };
    return { ...saved, phase: "result", quiz, result };
  }
  if (saved.phase === "result" && !saved.result) {
    return { ...saved, phase: "greeting", quiz };
  }
  return { ...saved, quiz };
}

type Props = {
  pages: ClientPage[];
};

export function AssessmentWizard({ pages }: Props) {
  const t = useTranslations("assessment");
  const tPages = useTranslations("assessment.pages");
  const submitMutation = useSubmitAssessment();

  // Switching language remounts this component (the locale is the root
  // segment of the URL), so state is seeded from sessionStorage on mount. The
  // lazy initializer only runs in the browser: page.tsx loads this component
  // with `ssr: false`, so there is no server markup for it to disagree with.
  const [initial] = useState(() => restore(readWizardSession(), pages));

  const [phase, setPhase] = useState<Phase>(initial.phase);
  const [respondent, setRespondent] = useState(initial.respondent);
  const [riskGroups, setRiskGroups] = useState(initial.riskGroups);
  const [quiz, dispatch] = useReducer(quizReducer, initial.quiz);
  const [result, setResult] = useState(initial.result);

  useEffect(() => {
    writeWizardSession({ phase, respondent, riskGroups, quiz, result });
  }, [phase, respondent, riskGroups, quiz, result]);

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
      const answers = toAnswerList(quiz.answers);
      setResult(await submitMutation.mutateAsync({ respondent, riskGroups, answers }));
      // Only once the screening has gone through, so an abandoned form does
      // not push its areas to the top of the next worker's shortlist.
      rememberAreas({
        province: respondent.provinceId,
        district: respondent.districtId,
        subDistrict: respondent.subDistrictId,
      });
      setPhase("result");
    } catch {
      toast.error(t("wizard.incomplete"));
      setPhase("quiz");
    }
  }

  // Straight back to the form, not the greeting: the worker has a queue of
  // people in front of them and has already read the intro once.
  function handleNextPerson() {
    clearWizardSession();
    dispatch({ type: "RESET" });
    setResult(null);
    setRiskGroups([]);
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
          disabled: riskGroups.length === 0,
          onClick: () => setPhase("quiz"),
        }}
      >
        <RiskGroupView selected={riskGroups} onChange={setRiskGroups} />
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

  if (phase === "result" && result && respondent) {
    return (
      <ResultView
        result={result}
        respondent={respondent}
        riskGroups={riskGroups}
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
