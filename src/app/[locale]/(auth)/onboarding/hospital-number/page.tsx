"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Hash } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { FormField } from "@/components/shared/form-field";
import { Input } from "@/components/shadcn/input";
import { useRouter } from "@/i18n/navigation";
import { hospitalNumberSchema, type HospitalNumberInput } from "@/lib/validation/auth";
import { useLinkHospitalNumber } from "@/lib/api/hooks/auth";

export default function OnboardingHospitalNumberPage() {
  const t = useTranslations("onboarding.hospitalNumber");
  const tValidation = useTranslations("validation");
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<HospitalNumberInput>({ resolver: zodResolver(hospitalNumberSchema) });

  const linkHospitalNumber = useLinkHospitalNumber({
    onSuccess: () => {
      router.replace("/");
      router.refresh();
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="space-y-1 text-center">
        <h1 className="text-font-cl1 text-2xl font-semibold">{t("title")}</h1>
        <p className="text-font-cl2 text-sm">{t("subtitle")}</p>
      </div>

      <form
        className="flex flex-col gap-4"
        onSubmit={handleSubmit((data) => linkHospitalNumber.mutate(data))}
      >
        <div className="bg-bg2 rounded-xl p-5">
          <FormField
            id="hospitalNumber"
            label={t("label")}
            icon={<Hash className="size-4" />}
            error={errors.hospitalNumber?.message && tValidation(errors.hospitalNumber.message)}
          >
            <Input
              id="hospitalNumber"
              type="text"
              inputMode="numeric"
              placeholder={t("placeholder")}
              className="text-font-cl1 placeholder:text-font-cl2 h-auto border-none bg-transparent p-0 text-sm shadow-none focus-visible:ring-0"
              {...register("hospitalNumber")}
            />
          </FormField>
        </div>

        <button
          type="submit"
          disabled={linkHospitalNumber.isPending}
          className="bg-btn1 text-btn1-fg hover:bg-btn1-hover rounded-lg py-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60"
        >
          {linkHospitalNumber.isPending ? t("submitting") : t("submit")}
        </button>
      </form>
    </div>
  );
}
