"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { FormField } from "@/components/shared/form-field";
import { MaskedInput } from "@/components/shared/masked-input";
import { OtpInput } from "@/components/shared/otp-input";
import { PinPad } from "@/components/shared/pin-pad";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import { Link, useRouter } from "@/i18n/navigation";
import { sendOtp, verifyOtp } from "@/lib/otp/client";
import {
  GENDER_CODES,
  PREFIX_CODES,
  registerSchema,
  type RegisterInput,
} from "@/lib/validation/auth";
import { useRegister, useSetPin } from "@/lib/api/hooks/auth";
import { useSession } from "@/lib/api/session";

const inputClassName =
  "text-font-cl1 placeholder:text-font-cl2 h-auto border-none bg-transparent p-0 text-sm shadow-none focus-visible:ring-0";

const submitButtonClassName =
  "bg-btn1 text-btn1-fg hover:bg-btn1-hover rounded-lg py-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

type Step = "form" | "otp" | "pin" | "pinConfirm";

export default function RegisterPage() {
  const t = useTranslations("auth.register");
  const tPrefix = useTranslations("auth.register.prefixOptions");
  const tGender = useTranslations("auth.register.genderOptions");
  const tValidation = useTranslations("validation");
  const router = useRouter();
  const signIn = useSession((s) => s.signIn);

  const [step, setStep] = useState<Step>("form");
  const [pending, setPending] = useState<RegisterInput | null>(null);
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [pin, setPin] = useState("");
  const [pinConfirm, setPinConfirm] = useState("");

  const registerMutation = useRegister({
    onSuccess: () => {
      toast.success(t("success"));
      // Registration signs the new account in; the guards need to know.
      signIn("user");
      setStep("pin");
    },
    onError: (error) => toast.error(error.message),
  });

  const setPinMutation = useSetPin({
    onSuccess: () => {
      router.replace("/onboarding/role");
      router.refresh();
    },
    onError: (error) => toast.error(error.message),
  });

  // --- Step 4: confirm PIN (second screen) ---------------------------------
  function onConfirmPin(confirmed: string) {
    if (confirmed !== pin) {
      toast.error(tValidation("pinMismatch"));
      setPin("");
      setPinConfirm("");
      setStep("pin");
      return;
    }
    setPinMutation.mutate({ pin });
  }

  // --- Step 1: registration form -------------------------------------------
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  async function onFormSubmit(values: RegisterInput) {
    setSending(true);
    const result = await sendOtp(values.phone);
    setSending(false);
    if (!result.ok) {
      toast.error(t("otp.sendFailed"));
      return;
    }
    setPending(values);
    setDemoCode(result.demoCode ?? null);
    setOtp("");
    setStep("otp");
  }

  // --- Step 2: OTP ----------------------------------------------------------
  async function onVerifyOtp() {
    if (!pending || otp.length !== 6) return;
    setVerifying(true);
    const result = await verifyOtp(pending.phone, otp);
    setVerifying(false);
    if (!result.ok) {
      toast.error(tValidation("otpInvalid"));
      return;
    }
    registerMutation.mutate(pending);
  }

  async function onResendOtp() {
    if (!pending) return;
    setSending(true);
    const result = await sendOtp(pending.phone);
    setSending(false);
    if (!result.ok) {
      toast.error(t("otp.sendFailed"));
      return;
    }
    setDemoCode(result.demoCode ?? null);
    setOtp("");
  }

  if (step === "otp") {
    return (
      <div className="flex flex-1 flex-col gap-6">
        <button
          type="button"
          onClick={() => setStep("form")}
          className="text-font-cl2 hover:text-font-cl1 flex items-center gap-1 text-sm"
        >
          <ArrowLeft className="size-4" />
          {t("otp.back")}
        </button>

        <div className="space-y-1 text-center">
          <h1 className="text-font-cl1 text-2xl font-semibold">{t("otp.title")}</h1>
          <p className="text-font-cl2 text-sm">
            {t("otp.subtitle", { phone: pending?.phone ?? "" })}
          </p>
        </div>

        {demoCode && (
          <div className="border-accent1/30 bg-accent1/10 text-accent1 rounded-xl border px-4 py-3 text-center text-sm">
            {t("otp.demoHint", { code: demoCode })}
          </div>
        )}

        <OtpInput
          value={otp}
          onChange={setOtp}
          onComplete={onVerifyOtp}
          autoFocus
          aria-label={t("otp.title")}
        />

        <button
          type="button"
          onClick={onVerifyOtp}
          disabled={otp.length !== 6 || verifying || registerMutation.isPending}
          className={submitButtonClassName}
        >
          {verifying || registerMutation.isPending ? t("otp.verifying") : t("otp.verify")}
        </button>

        <button
          type="button"
          onClick={onResendOtp}
          disabled={sending}
          className="text-font-cl4 text-sm font-medium hover:underline disabled:opacity-60"
        >
          {t("otp.resend")}
        </button>
      </div>
    );
  }

  if (step === "pin") {
    return (
      <div className="flex flex-1 flex-col gap-6">
        {/* Placeholder for the back button that appears on the confirm step —
            without it the heading and pad shift down by a row between steps. */}
        <span aria-hidden className="h-5" />

        <div className="space-y-1 text-center">
          <h1 className="text-font-cl1 text-2xl font-semibold">{t("pin.title")}</h1>
          <p className="text-font-cl2 text-sm">{t("pin.subtitle")}</p>
        </div>

        <PinPad
          value={pin}
          onChange={setPin}
          onComplete={() => {
            setPinConfirm("");
            setStep("pinConfirm");
          }}
        />
      </div>
    );
  }

  if (step === "pinConfirm") {
    return (
      <div className="flex flex-1 flex-col gap-6">
        <button
          type="button"
          onClick={() => {
            setPinConfirm("");
            setStep("pin");
          }}
          className="text-font-cl2 hover:text-font-cl1 flex h-5 items-center gap-1 text-sm"
        >
          <ArrowLeft className="size-4" />
          {t("pin.back")}
        </button>

        <div className="space-y-1 text-center">
          <h1 className="text-font-cl1 text-2xl font-semibold">{t("pin.confirmTitle")}</h1>
          <p className="text-font-cl2 text-sm">{t("pin.confirmSubtitle")}</p>
        </div>

        <PinPad
          value={pinConfirm}
          onChange={setPinConfirm}
          onComplete={onConfirmPin}
          disabled={setPinMutation.isPending}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      <h1 className="text-font-cl1 text-center text-2xl font-semibold">{t("title")}</h1>

      <form className="flex flex-col gap-4" onSubmit={handleSubmit(onFormSubmit)}>
        <div className="bg-bg2 flex flex-col gap-4 rounded-xl p-5">
          <div className="space-y-1.5">
            <Label htmlFor="prefix" className="text-font-cl1 text-xs font-medium">
              {t("prefix")}
              <span className="text-red-600" aria-hidden="true">
                {" *"}
              </span>
            </Label>
            <Controller
              name="prefix"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    id="prefix"
                    className="border-border1 bg-bg4 text-font-cl1 w-full rounded-lg"
                  >
                    <SelectValue placeholder={t("prefixPlaceholder")} />
                  </SelectTrigger>
                  <SelectContent>
                    {PREFIX_CODES.map((code) => (
                      <SelectItem key={code} value={code}>
                        {tPrefix(code)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.prefix?.message && (
              <p className="text-xs text-red-600">{tValidation(errors.prefix.message)}</p>
            )}
          </div>

          <FormField
            id="firstName"
            required
            label={t("firstName")}
            error={errors.firstName?.message && tValidation(errors.firstName.message)}
          >
            <Input
              id="firstName"
              type="text"
              autoComplete="given-name"
              placeholder={t("firstNamePlaceholder")}
              className={inputClassName}
              {...register("firstName")}
            />
          </FormField>

          <FormField
            id="lastName"
            required
            label={t("lastName")}
            error={errors.lastName?.message && tValidation(errors.lastName.message)}
          >
            <Input
              id="lastName"
              type="text"
              autoComplete="family-name"
              placeholder={t("lastNamePlaceholder")}
              className={inputClassName}
              {...register("lastName")}
            />
          </FormField>

          <FormField
            id="email"
            required
            label={t("email")}
            error={errors.email?.message && tValidation(errors.email.message)}
          >
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder={t("emailPlaceholder")}
              className={inputClassName}
              {...register("email")}
            />
          </FormField>

          <FormField
            id="password"
            required
            label={t("password")}
            error={errors.password?.message && tValidation(errors.password.message)}
          >
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder={t("passwordPlaceholder")}
              className={inputClassName}
              {...register("password")}
            />
          </FormField>

          <FormField
            id="phone"
            required
            label={t("phone")}
            error={errors.phone?.message && tValidation(errors.phone.message)}
          >
            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <MaskedInput
                  id="phone"
                  groups={[3, 3, 4]}
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  autoComplete="tel"
                  placeholder={t("phonePlaceholder")}
                  className={inputClassName}
                />
              )}
            />
          </FormField>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="gender" className="text-font-cl1 text-xs font-medium">
              {t("gender")}
              <span className="text-red-600" aria-hidden="true">
                {" *"}
              </span>
            </Label>
            <Controller
              name="gender"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    id="gender"
                    className="border-border1 bg-bg4 text-font-cl1 w-full rounded-lg"
                  >
                    <SelectValue placeholder={t("genderPlaceholder")} />
                  </SelectTrigger>
                  <SelectContent>
                    {GENDER_CODES.map((code) => (
                      <SelectItem key={code} value={code}>
                        {tGender(code)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.gender?.message && (
              <p className="text-xs text-red-600">{tValidation(errors.gender.message)}</p>
            )}
          </div>

          <FormField
            id="dateOfBirth"
            required
            label={t("dateOfBirth")}
            error={errors.dateOfBirth?.message && tValidation(errors.dateOfBirth.message)}
          >
            {/* A native date input rather than the calendar popover: entering a
                birth year means paging back decades, which the OS picker does
                far better than a month grid. */}
            <Input
              id="dateOfBirth"
              type="date"
              autoComplete="bday"
              max={new Date().toISOString().slice(0, 10)}
              className={inputClassName}
              {...register("dateOfBirth")}
            />
          </FormField>

          <FormField
            id="idCard"
            label={t("idCard")}
            error={errors.idCard?.message && tValidation(errors.idCard.message)}
          >
            <Controller
              name="idCard"
              control={control}
              render={({ field }) => (
                <MaskedInput
                  id="idCard"
                  groups={[1, 4, 5, 2, 1]}
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  placeholder={t("idCardPlaceholder")}
                  className={inputClassName}
                />
              )}
            />
          </FormField>

          <FormField
            id="address"
            label={t("address")}
            error={errors.address?.message && tValidation(errors.address.message)}
          >
            <Input
              id="address"
              type="text"
              autoComplete="street-address"
              placeholder={t("addressPlaceholder")}
              className={inputClassName}
              {...register("address")}
            />
          </FormField>
        </div>

        <button type="submit" disabled={sending} className={submitButtonClassName}>
          {sending ? t("otp.sending") : t("submit")}
        </button>
      </form>

      <p className="text-font-cl1 mt-auto pt-2 text-center text-sm">
        {t("haveAccount")}{" "}
        <Link href="/login" className="text-accent1 font-semibold hover:underline">
          {t("login")}
        </Link>
      </p>
    </div>
  );
}
