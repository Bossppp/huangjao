import { AlertTriangle, Check, /* Phone, */ Siren } from "lucide-react";
import { useTranslations } from "next-intl";
import type { RiskLevel } from "@/lib/assessment/config";
import { NO_RISK_GROUP, RISK_GROUP_IDS, type RiskGroupId } from "@/lib/assessment/risk-groups";
import type { AssessmentResult } from "@/lib/api/types";
import type { Respondent } from "@/lib/validation/respondent";

// Where the "call the hospital" button dials. Public env, inlined at build.
// Call-hospital button is hidden for now; see the result actions below.
// const HOSPITAL_PHONE = process.env.NEXT_PUBLIC_HOSPITAL_PHONE;

// Per-risk banner styling (icon + circle + ink + card), driven by the risk
// tokens in globals.css. Low sits inside a plain page card; medium carries the
// blue highlight border; high is a plain salmon card.
const BANNER: Record<
  RiskLevel,
  { Icon: typeof Siren; circle: string; ink: string; card: string; outline: string }
> = {
  low: {
    Icon: Check,
    circle: "bg-success",
    ink: "text-risk-low",
    card: "rounded-2xl border border-risk-low/25 bg-white p-4",
    outline: "",
  },
  medium: {
    Icon: AlertTriangle,
    circle: "bg-risk-medium/85",
    ink: "text-risk-medium",
    card: "rounded-2xl border border-risk-medium/40 bg-risk-medium-surface/55 p-4",
    outline: "border-risk-medium/40 text-risk-medium",
  },
  high: {
    Icon: Siren,
    circle: "bg-risk-high/80",
    ink: "text-risk-high-ink",
    card: "rounded-2xl border border-risk-high/30 bg-risk-high-surface/50 p-4",
    outline: "border-risk-high/40 text-risk-high",
  },
};

type Props = {
  result: AssessmentResult;
  respondent: Respondent;
  riskGroups: RiskGroupId[];
  /** Left out when people screen themselves: there is no next person. */
  onNext?: () => void;
};

/**
 * The verdict, read out to the person just screened. No way back into the
 * questions from here: the transaction has already gone, so re-answering
 * would only send a duplicate. The one exit is the next person, for those
 * screening others.
 */
export function ResultView({ result, respondent, riskGroups, onNext }: Props) {
  const t = useTranslations("assessment");
  const tGender = useTranslations("assessment.respondent.genderOptions");
  const tGroup = useTranslations("assessment.riskGroups.short");
  const { riskLevel } = result;
  const b = BANNER[riskLevel];
  const Icon = b.Icon;

  return (
    <div className="flex min-h-full flex-col gap-5 px-4 pt-4 pb-8">
      <h1 className="text-font-cl1 text-center text-base font-bold">{t("result.title")}</h1>

      {/* Whose result this is — the worker is screening several people in a
          row, and the name is two screens back by now. */}
      <div className="text-font-cl2 flex flex-col items-center gap-1 text-xs">
        <p className="flex flex-wrap items-center justify-center gap-2">
          <span className="text-font-cl1 font-semibold">
            {respondent.firstName} {respondent.lastName}
          </span>
          <span aria-hidden="true">·</span>
          <span>{tGender(respondent.gender)}</span>
          <span aria-hidden="true">·</span>
          <span>{t("result.age", { age: respondent.age })}</span>
        </p>
        <p className="flex flex-wrap items-center justify-center gap-x-2">
          {riskGroups.includes(NO_RISK_GROUP) ? (
            <span>{t("result.noRiskGroup")}</span>
          ) : (
            // Form order, not tap order — the same order `s01` is sent in.
            RISK_GROUP_IDS.filter((id) => riskGroups.includes(id)).map((id, i) => (
              <span key={id} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden="true">·</span>}
                {tGroup(id)}
              </span>
            ))
          )}
        </p>
      </div>

      <div className={b.card}>
        <div className="flex items-center gap-4">
          <span
            className={`flex size-16 shrink-0 items-center justify-center rounded-full ${b.circle}`}
          >
            <Icon className="size-8 text-white" />
          </span>
          <p className={`flex-1 text-2xl leading-tight font-bold ${b.ink}`}>
            {t(`result.riskTitle.${riskLevel}`)}
          </p>
        </div>
        <p className="text-font-cl1 mt-3 text-sm leading-relaxed">
          {t(`verdicts.${riskLevel}.summary`)}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-font-cl1 text-sm font-semibold">{t("result.recommendationTitle")}</p>
        <p className="text-font-cl1 text-sm leading-relaxed">
          {t(`verdicts.${riskLevel}.recommendation`)}
        </p>
      </div>

      <div className="mt-auto flex flex-col gap-3 pt-5">
        {/* Call-hospital button, hidden for now.
        {riskLevel !== "low" &&
          (HOSPITAL_PHONE ? (
            <a
              href={`tel:${HOSPITAL_PHONE}`}
              className={`bg-bg3 flex w-full items-center justify-center gap-2 rounded-xl border py-3.5 text-base font-bold transition-opacity active:opacity-80 ${b.outline}`}
            >
              <Phone className="size-5" />
              {t("result.callHospital")}
            </a>
          ) : (
            <span
              className={`bg-bg3 flex w-full items-center justify-center gap-2 rounded-xl border py-3.5 text-base font-bold opacity-60 ${b.outline}`}
            >
              <Phone className="size-5" />
              {t("result.callHospital")}
            </span>
          ))}
        */}
        {onNext && (
          <button
            type="button"
            onClick={onNext}
            className="bg-btn1 text-btn1-fg active:bg-btn1-hover w-full rounded-xl py-3.5 text-base font-bold transition-all active:scale-[0.98]"
          >
            {t("result.nextPerson")}
          </button>
        )}
      </div>
    </div>
  );
}
