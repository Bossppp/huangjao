"use client";

import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { useReducer, useState } from "react";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import type { ClientPage } from "@/lib/assessment/config";
import { unimplemetned } from "@/components/shared/bottom-nav";
import { useComputeAssessment, useSaveAssessment } from "@/lib/api/hooks/assessment";
import { IntroView } from "./IntroView";
import { ProgressBar } from "./ProgressBar";
import { QuestionCard } from "./QuestionCard";
import { ResultView, type ResultData } from "./ResultView";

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

type Props = {
  pages: ClientPage[];
};

export function AssessmentWizard({ pages }: Props) {
  const t = useTranslations("assessment");
  const tPages = useTranslations("assessment.pages");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const computeMutation = useComputeAssessment();
  const saveMutation = useSaveAssessment();

  const [state, dispatch] = useReducer(quizReducer, { pageIdx: 0, answers: {} });
  const [phase, setPhase] = useState<"intro" | "quiz" | "submitting" | "result">("intro");
  const [result, setResult] = useState<ResultData | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const currentPage = pages[state.pageIdx]!;
  const isLastPage = state.pageIdx === pages.length - 1;
  const canAdvance = isPageComplete(currentPage, state.answers);

  function getAnswers() {
    return Object.entries(state.answers).map(([questionId, optionIds]) => ({
      questionId,
      optionIds,
    }));
  }

  function goBack() {
    if (state.pageIdx > 0) {
      dispatch({ type: "PREV" });
    } else {
      setPhase("intro");
    }
  }

  async function handleNext() {
    if (!canAdvance) return;
    if (!isLastPage) {
      dispatch({ type: "NEXT" });
      return;
    }

    setPhase("submitting");
    try {
      const answers = getAnswers();
      const computed = await computeMutation.mutateAsync({ answers });
      // Persist every result. Booking used to be the save path for medium
      // risk; with no booking flow it would otherwise never be recorded.
      await saveMutation.mutateAsync({ answers });
      setIsSaved(true);
      setResult(computed);
      setPhase("result");
    } catch {
      toast.error(t("wizard.incomplete"));
      setPhase("quiz");
    }
  }

  async function handleSave() {
    try {
      await saveMutation.mutateAsync({ answers: getAnswers() });
      setIsSaved(true);
      toast.success(t("result.saveSuccess"));
    } catch {
      toast.error(t("wizard.incomplete"));
    }
  }

  // Appointment booking is not part of this app — the result screen keeps its
  // cards, but they announce the feature instead of starting a flow.
  const handleGetQueue = unimplemetned(tCommon("featureUnavailable"));

  function handleRetake() {
    dispatch({ type: "RESET" });
    setResult(null);
    setIsSaved(false);
    setPhase("intro");
  }

  if (phase === "intro") {
    return <IntroView onStart={() => setPhase("quiz")} />;
  }

  if (phase === "submitting") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <span className="border-accent1 size-8 animate-spin rounded-full border-2 border-t-transparent" />
        <p className="text-font-cl2 text-sm">{t("wizard.submitting")}</p>
      </div>
    );
  }

  if (phase === "result" && result) {
    return (
      <ResultView
        result={result}
        isSaved={isSaved}
        saving={saveMutation.isPending}
        onSave={handleSave}
        onBackHome={() => router.push("/")}
        onRetake={handleRetake}
        onGetQueue={handleGetQueue}
      />
    );
  }

  return (
    <div className="flex min-h-full flex-col">
      <div className="bg-bg3 sticky top-0 z-10 px-4 pt-4 pb-3 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={goBack}
            className="text-font-cl1 active:bg-bg4 flex size-8 shrink-0 items-center justify-center rounded-full transition-colors"
          >
            <ArrowLeft className="size-5" />
          </button>
          <div className="flex flex-1 flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-font-cl2 text-xs font-medium">
                {tPages(`${currentPage.id}.title`)}
              </span>
              <span className="text-font-cl1 text-xs font-semibold">
                {state.pageIdx + 1} / {pages.length}
              </span>
            </div>
            <ProgressBar current={state.pageIdx + 1} total={pages.length} />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-5 px-4 pt-5 pb-5">
        {currentPage.questions.map((question) => (
          <QuestionCard
            key={question.id}
            question={question}
            selectedIds={state.answers[question.id] ?? []}
            onAnswer={(qid, ids) =>
              dispatch({ type: "SET_ANSWER", questionId: qid, optionIds: ids })
            }
          />
        ))}
      </div>

      {/* Sticky, not fixed: it rides the bottom of the scroll area, so it lands
          flush on the nav whatever height the nav ends up (safe-area padding
          made the old `bottom-16` guess wrong on notched phones). `mt-auto`
          keeps it at the bottom when a page is shorter than the viewport. */}
      <div className="border-border1 bg-bg3/95 sticky bottom-0 mt-auto border-t px-4 py-3 backdrop-blur-sm">
        <button
          type="button"
          onClick={handleNext}
          disabled={!canAdvance}
          className="bg-btn1 text-btn1-fg active:bg-btn1-hover w-full rounded-xl py-3.5 text-sm font-semibold transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isLastPage ? t("wizard.viewResults") : t("wizard.next")}
        </button>
      </div>
    </div>
  );
}
