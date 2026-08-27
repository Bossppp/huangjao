/**
 * In-browser implementation of ApiClient.
 *
 * Ports the behaviour of the old tRPC routers (src/server/trpc/router/*) with
 * arrays and localStorage standing in for Postgres. The rules — how a risk
 * level is scored, which patients land in which doctor filter — are
 * deliberately identical, so what the demo shows matches what the real backend
 * will do.
 */

import { assessmentConfig, toClientPages } from "@/lib/assessment/config";
import { computeVerdict } from "@/lib/assessment/engine";
import {
  ApiError,
  type AnswersInput,
  type AssessmentAnswer,
  type ApiClient,
  type AssessmentSummary,
  type DashboardStats,
  type DoctorProfile,
  type Hospital,
  type LoginResult,
  type PatientFilter,
  type PatientRow,
  type SessionUser,
} from "../types";
import { buildTransactionEnvelope } from "../transaction/payload";
import { SEED_DOCTORS, SEED_HOSPITAL, SEED_USERS, type SeedUser } from "./seed";
import {
  addAssessment,
  addRegistered,
  getAssessments,
  getOverride,
  getRegistered,
  getSession,
  setOverride,
  setSession,
} from "./store";

/** Enough delay for loading skeletons to actually render. */
const LATENCY_MS = 200;

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), LATENCY_MS));
}

function unauthorized(): never {
  throw new ApiError(401, "Not signed in");
}

function newId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

// ── Resolving the current actor ──────────────────────────────────────────

/**
 * Seed users plus anything created through the register form, with each user's
 * stored overrides applied. This is the "users table".
 */
function allUsers(): SeedUser[] {
  const registered: SeedUser[] = getRegistered().map((r) => ({
    ...r,
    pin: r.pin ?? "",
    role: "non_patient",
    hospitalNumber: null,
    riskLevel: null,
    onboardedAt: null,
    tbDiagnosed: false,
    treatmentStatus: null,
    assignedDoctorId: null,
    assignedHospitalId: null,
    lastCheckinAt: null,
  }));

  return [...SEED_USERS, ...registered].map((user) => ({
    ...user,
    ...getOverride(user.id),
  }));
}

function findUser(id: string): SeedUser | undefined {
  return allUsers().find((u) => u.id === id);
}

function toSessionUser(user: SeedUser): SessionUser {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    prefix: user.prefix,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    idCard: user.idCard,
    address: user.address,
    hospitalNumber: user.hospitalNumber,
    riskLevel: user.riskLevel,
    onboardedAt: user.onboardedAt ? new Date(user.onboardedAt) : null,
    gender: user.gender,
    dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth) : null,
  };
}

/** The signed-in user, or 401. Mirrors `protectedProcedure`. */
function requireUser(): SeedUser {
  const session = getSession();
  if (session?.kind !== "user") unauthorized();
  const user = findUser(session.id);
  if (!user) unauthorized();
  return user;
}

/** The signed-in doctor, or 401. Mirrors `doctorProcedure`. */
function requireDoctor() {
  const session = getSession();
  if (session?.kind !== "doctor") unauthorized();
  const doctor = SEED_DOCTORS.find((d) => d.id === session.id);
  if (!doctor) unauthorized();
  return doctor;
}

// ── Doctor-side patient filters ──────────────────────────────────────────

/**
 * One funnel stage per filter — the single source of truth shared by
 * dashboardStats and the patient list, so a card's count always equals the
 * length of the list it opens. Ported from `buildPatientWhere` in the old
 * doctor router.
 */
function matchesFilter(
  user: SeedUser,
  filter: PatientFilter,
  doctorId: string,
  hospitalId: string,
): boolean {
  switch (filter) {
    case "all":
      // Everyone in this hospital's funnel: suspects, awaiting-result, and
      // confirmed patients.
      return user.assignedHospitalId === hospitalId;
    case "active":
      return (
        user.role === "patient" &&
        user.assignedDoctorId === doctorId &&
        user.treatmentStatus === "active"
      );
    case "high_risk":
      // Stage 1 — high-risk suspect, not yet a patient, no doctor yet.
      return (
        user.role === "non_patient" &&
        user.riskLevel === "high" &&
        user.treatmentStatus === null &&
        user.assignedHospitalId === hospitalId
      );
    case "waiting_result":
      // Stage 2 — talked to a doctor, awaiting test confirmation.
      return user.treatmentStatus === "waiting_result" && user.assignedHospitalId === hospitalId;
  }
}

function toPatientRow(user: SeedUser): PatientRow {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    hospitalNumber: user.hospitalNumber ?? "-",
    patientType: user.tbDiagnosed ? 1 : 2,
    riskLevel: user.riskLevel,
    treatmentStatus: user.treatmentStatus,
    lastCheckinAt: user.lastCheckinAt ? new Date(user.lastCheckinAt) : null,
  };
}

// ── Outbound transaction ─────────────────────────────────────────────────

/**
 * Ships a completed assessment to the LEXTECH transaction API.
 *
 * With no key configured the envelope is logged instead of sent, so the wire
 * format can be checked against the spec from DevTools. A transmission failure
 * is logged and swallowed on purpose: the user has their result either way,
 * and losing an analytics event should not fail the screen in front of them.
 */
async function sendTransaction(
  user: SeedUser,
  answers: AssessmentAnswer[],
  completedAt: Date,
): Promise<void> {
  let envelope;
  try {
    envelope = buildTransactionEnvelope({ user, answers, completedAt });
  } catch (error) {
    // A build failure means our own data is wrong (missing gender/age, an
    // unmapped question) — worth shouting about, since the server would just
    // answer 422.
    console.error("[transaction] failed to build payload", error);
    return;
  }

  const { transactionSender } = await import("../client");

  if (!transactionSender) {
    console.info(
      "[transaction] not sent (no NEXT_PUBLIC_API_URL / NEXT_PUBLIC_CKP_API_KEY).\n" +
        "Payload that would be POSTed to /v1/interactions:\n" +
        JSON.stringify(envelope, null, 2),
    );
    return;
  }

  try {
    const response = await transactionSender.send(envelope);
    console.info("[transaction] accepted", response.requestId);
  } catch (error) {
    console.error("[transaction] send failed", error);
  }
}

// ── The client ───────────────────────────────────────────────────────────

export function createMockClient(): ApiClient {
  return {
    auth: {
      async me() {
        return delay(toSessionUser(requireUser()));
      },

      async login(input) {
        const badCredentials = new ApiError(401, "Invalid credentials");

        // Doctors authenticate against their own list (email + password only)
        // and have no User record — the client routes them to the portal on
        // the returned `role`.
        if (input.actor === "doctor") {
          const doctor = SEED_DOCTORS.find((d) => d.email === input.identifier);
          if (!doctor || doctor.password !== input.credential) throw badCredentials;

          setSession({ kind: "doctor", id: doctor.id });
          const result: LoginResult = {
            id: doctor.id,
            email: doctor.email,
            role: "doctor",
            firstName: doctor.firstName,
            lastName: doctor.lastName,
          };
          return delay(result);
        }

        // Identifier is an email or a phone number.
        const user = allUsers().find((u) =>
          input.identifier.includes("@")
            ? u.email === input.identifier
            : u.phone === input.identifier,
        );
        if (!user) throw badCredentials;

        const secret = input.method === "pin" ? user.pin : user.password;
        if (!secret || secret !== input.credential) throw badCredentials;

        setSession({ kind: "user", id: user.id });
        return delay(toSessionUser(user));
      },

      async logout() {
        setSession(null);
        return delay({ ok: true } as const);
      },

      async register(input) {
        const taken = allUsers().find((u) => u.email === input.email || u.phone === input.phone);
        if (taken) {
          throw new ApiError(
            409,
            taken.email === input.email
              ? "Email is already registered"
              : "Phone number is already registered",
          );
        }

        const id = newId("usr");
        addRegistered({
          id,
          email: input.email,
          password: input.password,
          pin: null,
          prefix: input.prefix,
          firstName: input.firstName,
          lastName: input.lastName,
          phone: input.phone,
          idCard: input.idCard || null,
          address: input.address ?? null,
          gender: input.gender,
          dateOfBirth: input.dateOfBirth,
        });
        setSession({ kind: "user", id });

        const user = findUser(id);
        if (!user) throw new ApiError(500, "Registration failed");
        return delay(toSessionUser(user));
      },

      async setPin(input) {
        const user = requireUser();
        setOverride(user.id, { pin: input.pin });
        return delay(toSessionUser({ ...user, pin: input.pin }));
      },

      async selectRole(input) {
        const user = requireUser();
        // Patients still owe us a hospital number, so they aren't onboarded yet.
        const onboardedAt = input.role === "non_patient" ? new Date().toISOString() : null;
        setOverride(user.id, { role: input.role, onboardedAt });
        return delay(toSessionUser({ ...user, role: input.role, onboardedAt }));
      },

      async linkHospitalNumber(input) {
        const user = requireUser();
        const taken = allUsers().find(
          (u) => u.hospitalNumber === input.hospitalNumber && u.id !== user.id,
        );
        if (taken) throw new ApiError(409, "Hospital number is already in use");

        const onboardedAt = new Date().toISOString();
        setOverride(user.id, { hospitalNumber: input.hospitalNumber, onboardedAt });
        return delay(toSessionUser({ ...user, hospitalNumber: input.hospitalNumber, onboardedAt }));
      },
    },

    assessment: {
      async getPages() {
        return delay({ pages: toClientPages(assessmentConfig) });
      },

      async compute(input: AnswersInput) {
        return delay(computeVerdict(input.answers));
      },

      async save(input: AnswersInput) {
        const user = requireUser();
        const verdict = computeVerdict(input.answers);
        const submittedAt = new Date();

        // The completed survey goes to LEXTECH. Built here rather than in the
        // REST layer so the exact payload is produced — and inspectable —
        // whether or not a live key is configured.
        await sendTransaction(user, input.answers, submittedAt);

        const assessment: AssessmentSummary = {
          id: newId("asm"),
          submittedAt,
          riskLevel: verdict.riskLevel,
          score: verdict.score,
        };

        addAssessment({
          id: assessment.id,
          userId: user.id,
          submittedAt: submittedAt.toISOString(),
          riskLevel: verdict.riskLevel,
          score: verdict.score,
        });

        // Mirror the risk onto the user, exactly as the old router did.
        setOverride(user.id, { riskLevel: verdict.riskLevel });

        return delay(assessment);
      },

      async latest() {
        const user = requireUser();
        const [newest] = getAssessments(user.id);
        if (!newest) return delay(null);

        return delay({
          id: newest.id,
          submittedAt: new Date(newest.submittedAt),
          riskLevel: newest.riskLevel,
          score: newest.score,
        });
      },
    },

    doctor: {
      async me() {
        const doctor = requireDoctor();
        const profile: DoctorProfile = {
          id: doctor.id,
          prefix: doctor.prefix,
          firstName: doctor.firstName,
          lastName: doctor.lastName,
          specialty: doctor.specialty,
          email: doctor.email,
          hospitalName: SEED_HOSPITAL.name,
        };
        return delay(profile);
      },

      async dashboardStats() {
        const doctor = requireDoctor();
        const users = allUsers();
        const count = (filter: PatientFilter) =>
          users.filter((u) => matchesFilter(u, filter, doctor.id, doctor.hospitalId)).length;

        const stats: DashboardStats = {
          current: count("active"),
          highRisk: count("high_risk"),
          waitingResult: count("waiting_result"),
        };
        return delay(stats);
      },

      async patients(input) {
        const doctor = requireDoctor();
        const search = input.search?.trim().toLowerCase();

        const rows = allUsers()
          .filter((u) => matchesFilter(u, input.filter, doctor.id, doctor.hospitalId))
          .filter((u) => {
            if (!search) return true;
            return (
              u.firstName.toLowerCase().includes(search) ||
              u.lastName.toLowerCase().includes(search) ||
              (u.hospitalNumber ?? "").toLowerCase().includes(search)
            );
          })
          .sort((a, b) => (b.lastCheckinAt ?? "").localeCompare(a.lastCheckinAt ?? ""))
          .map(toPatientRow);

        return delay(rows);
      },

      async hospital() {
        const hospital: Hospital = {
          name: SEED_HOSPITAL.name,
          phone: SEED_HOSPITAL.phone,
        };
        return delay(hospital);
      },
    },
  };
}
