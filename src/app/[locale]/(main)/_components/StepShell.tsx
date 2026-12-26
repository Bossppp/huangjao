import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { ProgressBar } from "./ProgressBar";

type Props = {
  stepLabel: string;
  /** Left out on the steps before the screening proper, which are not counted. */
  progress?: { step: number; total: number };
  onBack: () => void;
  cta: {
    label: string;
    disabled?: boolean;
    onClick?: () => void;
    /** Submit a form that lives inside `children` instead of calling onClick. */
    form?: string;
  };
  children: ReactNode;
};

/**
 * The chrome every wizard step shares: back button + step label + progress on
 * top, one primary action pinned to the bottom.
 *
 * The action bar is sticky, not fixed: it rides the bottom of the scroll area,
 * so it lands flush against the shell whatever the safe-area padding ends up
 * being. `mt-auto` keeps it at the bottom when a step is shorter than the
 * viewport.
 */
export function StepShell({ stepLabel, progress, onBack, cta, children }: Props) {
  return (
    <div className="flex min-h-full flex-col">
      <div className="bg-bg3 sticky top-0 z-10 px-4 pt-4 pb-3 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="text-font-cl1 active:bg-bg4 flex size-8 shrink-0 items-center justify-center rounded-full transition-colors"
          >
            <ArrowLeft className="size-5" />
          </button>
          <div className="flex flex-1 flex-col gap-1.5">
            <div className="flex items-center justify-between">
              {/* Without the bar under it the label is the whole header, so it gets more room. */}
              <span className={`text-font-cl2 font-medium ${progress ? "text-xs" : "text-sm"}`}>
                {stepLabel}
              </span>
              {progress && (
                <span className="text-font-cl1 text-xs font-semibold">
                  {progress.step} / {progress.total}
                </span>
              )}
            </div>
            {progress && <ProgressBar current={progress.step} total={progress.total} />}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-5 px-4 pt-5 pb-5">{children}</div>

      <div className="border-border1 bg-bg3/95 sticky bottom-0 mt-auto border-t px-4 py-3 backdrop-blur-sm">
        <button
          type={cta.form ? "submit" : "button"}
          form={cta.form}
          onClick={cta.onClick}
          disabled={cta.disabled}
          className="bg-btn1 text-btn1-fg active:bg-btn1-hover w-full rounded-xl py-3.5 text-sm font-semibold transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {cta.label}
        </button>
      </div>
    </div>
  );
}
