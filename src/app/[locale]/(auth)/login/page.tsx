"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Lock, User } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { z } from "zod";
import { ActorToggle, type Actor } from "@/components/shared/actor-toggle";
import { unimplemetned } from "@/components/shared/bottom-nav";
import { FormField } from "@/components/shared/form-field";
import { PinPad } from "@/components/shared/pin-pad";
import { Input } from "@/components/shadcn/input";
import { Link, useRouter } from "@/i18n/navigation";
import { useLogin } from "@/lib/api/hooks/auth";
import { useSession } from "@/lib/api/session";

// `method` and `actor` are UI toggles merged in at submit; the form itself only
// collects the identifier (phone/email) and the credential (password/PIN).
const loginFormSchema = z.object({
  identifier: z.string().min(1, "identifierRequired"),
  credential: z.string().min(1, "credentialRequired"),
});
type LoginFormValues = z.infer<typeof loginFormSchema>;
type Method = "password" | "pin";
// PIN entry gets its own step rather than unfolding a keypad under the form:
// the pad is tall enough that it pushed the submit button off a short screen,
// and a full screen for it matches how registration already collects a PIN.
type Step = "form" | "pin";

export default function LoginPage() {
  const t = useTranslations("auth.login");
  const tValidation = useTranslations("validation");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const signIn = useSession((s) => s.signIn);
  const [step, setStep] = useState<Step>("form");
  const [actor, setActor] = useState<Actor>("user");
  const [method, setMethod] = useState<Method>("password");
  const isDoctor = actor === "doctor";
  // Doctors authenticate with email + password only.
  const effectiveMethod: Method = isDoctor ? "password" : method;

  const {
    register,
    handleSubmit,
    control,
    getValues,
    reset,
    trigger,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { identifier: "", credential: "" },
  });

  const loginMutation = useLogin({
    onSuccess: (data) => {
      toast.success(t("success"));
      // Record which kind of actor this is — the route guards read it to
      // decide which app shell the session belongs in.
      if (data.role === "doctor") {
        signIn("doctor");
        router.replace("/doctor/dashboard");
        router.refresh();
        return;
      }
      signIn("user");
      router.replace("/");
      router.refresh();
    },
    onError: (error) => {
      toast.error(error.message);
      reset({ identifier: getValues("identifier"), credential: "" });
    },
  });

  const submitLogin = handleSubmit((data) =>
    loginMutation.mutate({ ...data, method: effectiveMethod, actor }),
  );

  /**
   * Password logs in directly. PIN validates just the identifier and hands
   * off to the keypad step — the credential is still empty at this point, so
   * the full schema would reject it.
   */
  async function onFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (effectiveMethod === "pin") {
      if (await trigger("identifier")) setStep("pin");
      return;
    }
    void submitLogin(event);
  }

  function selectMethod(next: Method) {
    setMethod(next);
    reset({ identifier: getValues("identifier"), credential: "" });
  }

  if (step === "pin") {
    return (
      <div className="flex flex-1 flex-col gap-6">
        <button
          type="button"
          onClick={() => {
            reset({ identifier: getValues("identifier"), credential: "" });
            setStep("form");
          }}
          className="text-font-cl2 hover:text-font-cl1 flex h-5 items-center gap-1 text-sm"
        >
          <ArrowLeft className="size-4" />
          {tCommon("back")}
        </button>

        <div className="space-y-1 text-center">
          <h1 className="text-font-cl1 text-2xl font-semibold">{t("pinStepTitle")}</h1>
          {/* Echo the identifier so it is obvious which account is being
              unlocked — the field itself is a screen away now. */}
          <p className="text-font-cl2 text-sm">{getValues("identifier")}</p>
        </div>

        <Controller
          name="credential"
          control={control}
          render={({ field }) => (
            <PinPad
              value={field.value}
              onChange={field.onChange}
              // Submits itself on the sixth digit; there is no button to press.
              onComplete={() => void submitLogin()}
              disabled={loginMutation.isPending}
            />
          )}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="flex justify-end">
        <ActorToggle
          value={actor}
          onChange={(next) => {
            setActor(next);
            reset({ identifier: getValues("identifier"), credential: "" });
          }}
        />
      </div>

      <div className="space-y-1 text-center">
        <h1 className="text-font-cl1 text-2xl font-semibold">
          {isDoctor ? t("titleDoctor") : t("title")}
        </h1>
        <p className="text-font-cl2 text-sm">{t("subtitle")}</p>
      </div>

      <form className="flex flex-1 flex-col gap-6" onSubmit={onFormSubmit}>
        <div className="bg-bg2 flex flex-col gap-4 rounded-xl p-5">
          <FormField
            id="identifier"
            label={isDoctor ? t("email") : t("identifier")}
            icon={isDoctor ? <User className="size-4" /> : undefined}
            error={errors.identifier?.message && tValidation(errors.identifier.message)}
          >
            <Input
              id="identifier"
              type="text"
              inputMode={isDoctor ? "email" : "text"}
              autoComplete="username"
              placeholder={isDoctor ? t("emailPlaceholder") : t("identifierPlaceholder")}
              className="text-font-cl1 placeholder:text-font-cl2 h-auto border-none bg-transparent p-0 text-sm shadow-none focus-visible:ring-0"
              {...register("identifier")}
            />
          </FormField>

          {!isDoctor && (
            <div className="border-border1 bg-bg4 grid grid-cols-2 gap-1 rounded-lg border p-1">
              {(["password", "pin"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => selectMethod(m)}
                  aria-pressed={method === m}
                  className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                    method === m ? "bg-btn1 text-btn1-fg" : "text-font-cl2 hover:text-font-cl1"
                  }`}
                >
                  {m === "password" ? t("methodPassword") : t("methodPin")}
                </button>
              ))}
            </div>
          )}

          {effectiveMethod === "password" && (
            <>
              <FormField
                id="credential"
                label={t("password")}
                icon={<Lock className="size-4" />}
                error={errors.credential?.message && tValidation(errors.credential.message)}
              >
                <Input
                  id="credential"
                  type="password"
                  autoComplete="current-password"
                  placeholder={t("passwordPlaceholder")}
                  className="text-font-cl1 placeholder:text-font-cl2 h-auto border-none bg-transparent p-0 text-sm shadow-none focus-visible:ring-0"
                  {...register("credential")}
                />
              </FormField>

              <div className="text-right">
                <button type="button" onClick={unimplemetned(t("comingSoon"))}>
                  <span className="text-font-cl4 text-sm font-medium hover:underline">
                    {t("forgotPassword")}
                  </span>
                </button>
              </div>
            </>
          )}
        </div>

        <button
          type="submit"
          disabled={loginMutation.isPending}
          className="bg-btn1 text-btn1-fg hover:bg-btn1-hover mt-auto rounded-lg py-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loginMutation.isPending ? t("submitting") : t("submit")}
        </button>
      </form>

      {isDoctor ? (
        <p className="text-font-cl2 pt-2 text-center text-xs">{t("doctorAccountNotice")}</p>
      ) : (
        <p className="text-font-cl1 pt-2 text-center text-sm">
          {t("noAccount")}{" "}
          <Link href="/register" className="text-accent1 font-semibold hover:underline">
            {t("register")}
          </Link>
        </p>
      )}
    </div>
  );
}
