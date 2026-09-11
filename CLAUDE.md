@AGENTS.md

# Rule

- Never modify or create any file without permission.
- Always propose a plan first and **ask before every change** — wait for the user's
  confirmation before starting to edit files.
- Provide only the direct output, facts, or requested code. Do not include any introductory remarks, conversational filler, concluding notes, or unnecessary comments.

# huangjao (frontend)

Frontend-only shell ("หน้ากาก") for the huangjao TB-screening app. Next.js 16 (App
Router) + Tailwind v4 + shadcn/ui. **No database, no server code, no API routes.** All
data comes from an external REST backend, with a client-side mock as the default so every
screen is playable without one.

Split out of the original full-stack app (Next.js + tRPC + Prisma/Postgres), which stays
the reference for behaviour but is not a dependency.

## Stack

- Next.js 16, React 19, TypeScript, Tailwind v4
- shadcn/ui (Nova preset: Radix + Lucide icons + Geist font)
- TanStack Query v5 for all server state — there is no tRPC here
- Zod v4 — **pinned to `4.0.17`**, do not bump without checking `@hookform/resolvers`
  compatibility (newer zod 4.x minor versions break its types)
- zustand for the session discriminator, next-intl for th / en / th-x-isan
  - Isan is `th-x-isan`, served at `/isan` via `localePrefix.prefixes`. Do not
    "simplify" the id to `isan` (`Intl` throws `RangeError` on a four-letter
    primary subtag) or to its ISO 639-3 code `tts` (no CLDR data — it resolves
    to `en-US`, and it reads as text-to-speech).
- pnpm (pinned via the `packageManager` field)

## Scope

Deliberately narrower than the original app:

- **No queue / appointment booking.** The patient flow ends at the assessment result. The
  result screen still _shows_ the Telemedicine and hospital cards, but tapping them fires
  the `unimplemetned()` toast rather than starting a flow.
- **No doctor queue management.** The doctor portal is patient data only: the dashboard's
  three funnel counts and the searchable, filterable patient list.

Don't reintroduce queue models, routes, or message keys without being asked.

## The API seam

Everything crossing the app boundary goes through `src/lib/api/`:

```
UI  ──▶  hooks/*      React Query hooks — the ONLY thing UI may import
         client.ts    picks an implementation from NEXT_PUBLIC_API_URL
         rest/*       fetch against the real backend
         mock/*       seed data + localStorage
         types.ts     the contract both implementations satisfy
```

Rules:

1. **UI never imports `rest/` or `mock/` directly** — only `hooks/`. That is what keeps
   the app indifferent to where data comes from.
2. Both implementations satisfy the same `ApiClient` interface in `types.ts`. Adding an
   operation means adding it in four places: `types.ts`, `mock/client.ts`,
   `rest/client.ts`, `hooks/`.
3. Failures on both sides throw `ApiError { status, message }`, so `onError` handlers
   behave the same in either mode.
4. `types.ts` replaces what Prisma used to generate. It is hand-written — there is no
   codegen step to re-run.

## Mock mode

Active whenever `NEXT_PUBLIC_API_URL` is empty (the default). Same idea as the OTP demo
mode in `src/lib/otp/client.ts`, which predates it.

Seed accounts live in `src/lib/api/mock/seed.ts` — 4 users and 2 doctors at one hospital.
Every user logs in with password `user1234` or their 6-digit PIN; doctors use
`doctor1234`. Phone numbers are `080000000{1..4}`.

| Account               | Who                                               |
| --------------------- | ------------------------------------------------- |
| `0800000001` / usr_1  | Confirmed TB patient, active treatment, has an HN |
| `0800000002` / usr_2  | High-risk suspect (the doctor's high-risk pool)   |
| `0800000003` / usr_3  | Medium risk, awaiting test results                |
| `0800000004` / usr_4  | Low risk, screened clear                          |
| `somsak@huangjao.dev` | Doctor                                            |
| `kanya@huangjao.dev`  | Doctor                                            |

Local changes (session, submitted assessments, onboarding) persist to `localStorage`
under `huangjao.mock.v1`. Clear that key — or call `resetMockStore()` — to get back to
the seed state. Seed data itself is never copied into storage, so editing `seed.ts` takes
effect without users having to clear anything.

The mock deliberately reproduces the real rules rather than returning canned values: risk
scoring runs through the actual `src/lib/assessment/engine.ts`, and the doctor's patient
filters use the same four funnel predicates as the original backend. What the demo shows
is what the backend should do.

## The transaction API (the only real integration)

LEXTECH's `POST /v1/interactions` accepts a completed assessment. It is a one-way
event sink: it returns `{ accepted: true }` and **no risk level**, so the frontend
scores the survey itself and sends `total_score` along. Everything else —
sign-in, the doctor portal, the patient list — has no endpoint yet and runs on
the mock. See the commented `PENDING_ENDPOINTS` in `src/lib/api/rest/endpoints.ts`.

The questionnaire in `src/lib/assessment/config.ts` is built **from the spec's own
field table**: six questions, ids `q01`-`q06`, scored 3/3/1/1/1/1. A question id
here is the payload field it is sent as, so `src/lib/api/transaction/payload.ts`
needs no mapping table. Keep it that way — if the two ever diverge, add the
mapping in `payload.ts` rather than renaming questions out of step with the spec.

The three questions the payload has no slot for (chronic low-grade fever, a
household TB contact, seven risk factors) were dropped. **Their Thai and English
copy is preserved under `assessment.questionsArchived` in `messages/*.json`** —
this repo has no git history, so that archive is the only copy. Restore from
there if LEXTECH widens the payload.

Two things still to confirm with LEXTECH:

1. **Risk bands are ours, not theirs.** The spec defines field values but never
   says which total means low/medium/high. The bands in `config.ts` (0 / 1-2 / 3+)
   carry over the original questionnaire's behaviour.
2. **The spec has been revised without a version bump** — both revisions say
   "Version 1.0" while the scoring and date format changed. Diff any new copy
   against `config.ts` before trusting it.

## Gotchas

1. **Next.js 16, not 14/15.** Check `node_modules/next/dist/docs/` before writing
   framework code. `cookies()`, `headers()`, `params`, `searchParams` are Promises.
2. **Auth guards are client-side** (`(main)/layout.tsx`, `(doctor)/layout.tsx`). They
   decide which screen to show; they are not a security boundary — the backend enforces
   access on its own endpoints.
3. **Never read `localStorage` during render.** `src/lib/api/mock/store.ts` is only safe
   inside a React Query `queryFn` or an event handler. Reading it in a component body
   causes a hydration mismatch.
4. `useSession` stores only _which kind_ of actor is signed in (user vs doctor). Profiles
   always come from the API. Without it, a signed-in doctor on a patient route is
   indistinguishable from a signed-out visitor (both 401 on `/me`).

## Conventions

- Path alias `@/*` → `src/*`.
- One component per file, default export named after the file (`PascalCase.tsx`).
  Hooks/utils/schemas: named exports, `kebab-case.ts`.
- Zod schemas live in `src/lib/validation/*` and are shared by the API layer and
  `zodResolver` in client forms — define once, use both places.
- shadcn components in `src/components/shadcn/*` are generated — don't hand-edit, run
  `pnpm dlx shadcn@latest add <component>` instead.

## Code quality bar

Write this code as a senior system designer would review it:

- **Minimal TypeScript**: no `any`, no unnecessary type assertions, prefer inferred types
  from Zod schemas over hand-written duplicates.
- **No premature abstraction**: don't introduce a generic CRUD factory or service layer
  until there are ≥2 real call sites that need it. Three similar lines beat a speculative
  helper.
- **UI must not look like a wireframe**: every screen built with shadcn primitives —
  consistent spacing (Tailwind scale, not arbitrary px), proper loading/empty/error states
  for every query, `sonner` toasts for mutation feedback. Don't ship a page with only a
  happy path.
- Run `pnpm typecheck && pnpm lint && pnpm format:check` before considering a change done.

## Local dev

- `pnpm install && pnpm dev` — works with no `.env` at all (mock mode).
- `cp .env.example .env` and set `NEXT_PUBLIC_API_URL` to point at a real backend.
