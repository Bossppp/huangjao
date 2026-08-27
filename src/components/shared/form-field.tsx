import type { ReactNode } from "react";
import { Label } from "@/components/shadcn/label";

type FormFieldProps = {
  id: string;
  label: string;
  icon?: ReactNode;
  error?: string;
  /** Marks the field with a red asterisk. */
  required?: boolean;
  children: ReactNode;
};

export function FormField({ id, label, icon, error, required, children }: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-font-cl1 text-xs font-medium">
        {label}
        {required && (
          // Decorative — the input's own validation is what actually enforces
          // this, so screen readers shouldn't announce a stray asterisk.
          <span className="text-red-600" aria-hidden="true">
            {" *"}
          </span>
        )}
      </Label>
      <div className="border-border1 bg-bg4 flex items-center gap-2 rounded-lg border px-3 py-2.5">
        <div className="flex-1">{children}</div>
        {icon && <span className="text-font-cl2">{icon}</span>}
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
