import { AlertTriangle, ArrowLeft, Check, Hospital, Siren, Sparkles, Video } from "lucide-react";
import { useTranslations } from "next-intl";
import { LinkItem } from "@/components/shared/link-item";
import type { RiskLevel } from "@/lib/assessment/config";
import { LowRiskActions } from "./LowRiskActions";
import { RiskActions } from "./RiskActions";

export type ResultData = {
  riskLevel: RiskLevel;
  score: number;
};

// Per-risk banner styling (icon + circle + ink + card), driven by the risk
// tokens in globals.css. Low sits inside the page card so it has no surface of
// its own; medium carries the blue highlight border; high is a plain salmon card.
const BANNER: Record<RiskLevel, { Icon: typeof Siren; circle: string; ink: string; card: string }> =
  {
    low: { Icon: Check, circle: "bg-success", ink: "text-risk-low", card: "" },
    medium: {
      Icon: AlertTriangle,
      circle: "bg-risk-medium/85",
      ink: "text-risk-medium",
      card: "border-highlight rounded-2xl border-2 bg-risk-medium-surface/55 p-4",
    },
    high: {
      Icon: Siren,
      circle: "bg-risk-high/80",
      ink: "text-risk-high-ink",
      card: "rounded-2xl bg-risk-high-surface/50 p-4",
    },
  };

type Props = {
  result: ResultData;
  isSaved: boolean;
  saving: boolean;
  onSave: () => void;
  onBackHome: () => void;
  onRetake: () => void;
  onGetQueue: () => void;
};

export function ResultView({
  result,
  isSaved,
  saving,
  onSave,
  onBackHome,
  onRetake,
  onGetQueue,
}: Props) {
  const t = useTranslations("assessment");
  const tCommon = useTranslations("common");
  const { riskLevel } = result;

  let saveLabel = t("result.save");
  if (saving) saveLabel = t("result.saving");
  if (isSaved) saveLabel = t("result.saved");

  return (
    <div className="flex flex-col gap-5 px-4 pt-4 pb-28">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="text-font-cl1 active:bg-bg4 flex size-8 shrink-0 items-center justify-center rounded-full transition-colors"
          aria-label={tCommon("back")}
        >
          <ArrowLeft className="size-5" />
        </button>
        <h1 className="text-font-cl1 flex-1 text-center text-base font-bold">
          {t("result.title")}
        </h1>
        <span className="size-8 shrink-0" />
      </div>

      {riskLevel === "low" && (
        <>
          <div className="bg-bg3 flex flex-col gap-4 rounded-2xl p-4">
            <RiskBanner riskLevel="low" summary={t("verdicts.low.summary")}>
              {t("result.riskTitle.low")}
            </RiskBanner>
            <div className="flex flex-col gap-2">
              <p className="text-font-cl1 text-sm font-semibold">{t("result.recommendedSteps")}</p>
              <LowRiskActions onRetake={onRetake} />
            </div>
            <AiInsight ink="text-risk-low" text={t("result.aiInsight.low")} />
          </div>
          <button
            type="button"
            onClick={onSave}
            disabled={isSaved || saving}
            className="bg-risk-low rounded-xl py-3.5 text-sm font-semibold text-white transition-opacity active:opacity-80 disabled:opacity-60"
          >
            {saveLabel}
          </button>
        </>
      )}

      {riskLevel === "medium" && (
        <>
          <RiskBanner riskLevel="medium" summary={t("verdicts.medium.summary")}>
            {t("result.riskTitle.medium")}
          </RiskBanner>
          <div className="flex flex-col gap-2">
            <p className="text-font-cl1 text-sm font-semibold">{t("result.recommendedSteps")}</p>
            <MediumActions onGetQueue={onGetQueue} />
          </div>
          <AiInsight ink="text-risk-medium" text={t("result.aiInsight.medium")} />
        </>
      )}

      {riskLevel === "high" && (
        <>
          <RiskBanner riskLevel="high" summary={t("verdicts.high.summary")}>
            {t("result.riskTitle.high")}
          </RiskBanner>
          <RiskActions accent="high" onGetQueue={onGetQueue} />
        </>
      )}
    </div>
  );
}

function RiskBanner({
  riskLevel,
  summary,
  children,
}: {
  riskLevel: RiskLevel;
  summary: string;
  children: React.ReactNode;
}) {
  const b = BANNER[riskLevel];
  const Icon = b.Icon;
  return (
    <div className={b.card}>
      <div className="flex items-center gap-4">
        <span
          className={`flex size-16 shrink-0 items-center justify-center rounded-full ${b.circle}`}
        >
          <Icon className="size-8 text-white" />
        </span>
        <p className={`flex-1 text-2xl leading-tight font-bold ${b.ink}`}>{children}</p>
      </div>
      <p className="text-font-cl1 mt-3 text-sm leading-relaxed">{summary}</p>
    </div>
  );
}

// Medium-risk "1. เข้ารับการตรวจเพิ่มเติม" block. Booking isn't built, so both
// cards report the feature as unavailable rather than starting a flow.
function MediumActions({ onGetQueue }: { onGetQueue: () => void }) {
  const t = useTranslations("assessment.result.mediumActions");
  return (
    <div className="bg-risk-medium-surface/40 flex flex-col gap-2 rounded-2xl p-3">
      <p className="text-font-cl1 px-1 text-sm font-semibold">{t("stepTitle")}</p>
      <LinkItem
        icon={<Video className="text-risk-medium size-5 shrink-0" />}
        label={t("telemedicine")}
        sub={t("telemedicineSub")}
        onClick={onGetQueue}
        hideChevron
      />
      <LinkItem
        icon={<Hospital className="text-risk-medium size-5 shrink-0" />}
        label={t("onsite")}
        sub={t("onsiteSub")}
        onClick={onGetQueue}
        hideChevron
      />
    </div>
  );
}

function AiInsight({ ink, text }: { ink: string; text: string }) {
  const t = useTranslations("assessment.result.aiInsight");
  return (
    <div className="flex flex-col gap-1">
      <div className={`flex items-center gap-1.5 text-sm font-bold ${ink}`}>
        <Sparkles className="size-4" />
        {t("title")}
      </div>
      <p className={`text-xs leading-relaxed ${ink}`}>{text}</p>
    </div>
  );
}
