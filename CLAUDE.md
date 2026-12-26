@AGENTS.md

# Rule

- Never modify or create any file without permission.
- Always propose a plan first and **ask before every change** — wait for the user's
  confirmation before starting to edit files.
- Provide only the direct output, facts, or requested code. Do not include any introductory remarks, conversational filler, concluding notes, or unnecessary comments.

# huangjao (frontend)

TB-screening survey for village health volunteers (อสม.) and subdistrict health-centre
staff (รพ.สต.). Next.js 16 (App Router) + Tailwind v4 + shadcn/ui. **No database, no
server code, no API routes, no accounts.** The health worker opens the app, types in who
they are screening, answers six questions on that person's behalf, and reads out the
result. The finished survey goes to LEXTECH as one transaction.

This is the survey-only cut of a larger app. The full version — sign-in, patient
dashboard, doctor portal, three languages — is tagged `release-1` on GitHub and is the
reference for anything that needs restoring.

## Stack

- Next.js 16, React 19, TypeScript, Tailwind v4
- shadcn/ui (Nova preset: Radix + Lucide icons) — only `input`, `label`, `popover`, `sonner` remain
- TanStack Query v5 for the two API calls — there is no tRPC here
- Zod v4 — **pinned to `4.0.17`**, do not bump without checking `@hookform/resolvers`
  compatibility (newer zod 4.x minor versions break its types)
- next-intl for th / en / th-x-isan
  - Isan is `th-x-isan`, served at `/isan` via `localePrefix.prefixes`. Do not
    "simplify" the id to `isan` (`Intl` throws `RangeError` on a four-letter
    primary subtag) or to its ISO 639-3 code `tts` (no CLDR data — it resolves
    to `en-US`, and it reads as text-to-speech).
- pnpm (pinned via the `packageManager` field)

## The flow

One page (`src/app/[locale]/(main)/page.tsx`), one wizard, eight phases:

```
greeting → role → [screener] → respondent → riskGroup → quiz (2 pages × 3 questions) → submitting → result
```

- **greeting** is read before anyone says who they are, so it suits a health worker, a
  relative, or someone screening themselves.
- **role** asks who is holding the phone (`src/lib/validation/screener.ts`): `worker`
  (อสม./แพทย์), `self` or `family`.
- **screener** collects the name, surname and mobile number of whoever fills in for
  someone else — asked of `worker` and `family` only; `self` skips it. It stays on the
  device: the transaction has no field for it.
- **respondent** collects name, gender, age, mobile number and address (house no.,
  หมู่, province → district → sub-district). Age is asked outright, not derived from a
  birth date. The mobile number may be `-` when the person has none, and is sent as is.
  Its heading changes with the role.
- **riskGroup** is a multi-select (`src/lib/assessment/risk-groups.ts`): eight groups
  `rg01`–`rg08`, numbered as on the paper form, plus `rg00` "none of these", which
  locks out the others and vice versa (disabled, not auto-unticked).
- **result** has no way back into the questions — the transaction has already gone. For
  `worker` and `family` its one exit, "screen the next person", returns to `respondent`
  with role and screener kept; for `self` there is no exit.

The progress bar counts `respondent` and `riskGroup` as steps 1–2 and the questionnaire
pages after them (`LEAD_STEPS` in `AssessmentWizard.tsx`); `role` and `screener` show no
progress bar.

The wizard mirrors its state to `sessionStorage` (`src/lib/assessment/wizard-session.ts`)
— not to remember anything, but to survive the remount that a language switch causes
(the locale is the root URL segment, so `/` → `/isan` rebuilds the whole tree). It is
tab-scoped, gone when the tab closes, and the screened person's details are cleared the
moment "screen the next person" is tapped (role and screener are kept for the next one).
Nothing else is persisted; each person screened is a one-off.

## Address data

`src/lib/address/thai-address.json` holds every province, district and sub-district
(id, Thai and English name), built by `scripts/build-thai-address.mjs` from a checkout of
[kongvut/thai-province-data](https://github.com/kongvut/thai-province-data) (MIT). It is
lazy-loaded on first use, so it is not in the first bundle. Re-run the script when the
dataset publishes boundary changes; prettier ignores the file on purpose.

The pickers are cascading (`AddressPicker.tsx`): a level stays disabled until the one
above is picked, and changing a level clears everything below it. Sub-district names
repeat across districts (795 names are shared), which is why it is not one search box.

Each picker offers "recent" picks from `localStorage` (`huangjao.recentAreas.v1`, 3 per
level, written only after a successful submit). Only area ids are stored — never a name,
phone or house number — because no client-side store is safer than another without a
backend; the defence is keeping nothing worth reading.

## The API seam

Everything crossing the app boundary goes through `src/lib/api/`:

```
UI  ──▶  hooks/*        React Query hooks — the ONLY thing UI may import
         client.ts      the ApiClient + the transaction sender (env-gated)
         mock/client.ts the ApiClient: static questionnaire + real scoring
         rest/*         fetch against LEXTECH
         transaction/   builds the envelope the spec describes
         types.ts       the contract
```

`ApiClient` has two operations: `assessment.getPages()` and `assessment.submit()`.
The "mock" client is not a fake — the questionnaire is config and scoring runs through
the real `src/lib/assessment/engine.ts`, so it gives the verdict a backend would. What
it stands in for is transmission: `submit()` builds the transaction and hands it to the
sender when one is configured.

Rules:

1. **UI never imports `rest/`, `mock/` or `transaction/` directly** — only `hooks/`.
2. Failures throw `ApiError { status, message }`.
3. `types.ts` is hand-written — there is no codegen step to re-run.

## The transaction API (the only real integration)

LEXTECH's `POST /v1/interactions` accepts a completed assessment. It is a one-way
event sink: it returns `{ accepted: true }` and **no risk level**, so the frontend
scores the survey itself and sends `total_score` along.

Spec **1.1** (24 Aug 2026) added `telemed`, an `address` line and `s01`; a later
example split the address into five fields. All strings, built in `payload.ts`:

| field         | built from                                                        | example                                                           |
| ------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------- |
| `telemed`     | mobile number, digits only                                        | `"0812345678"`                                                    |
| `house_no`    | house number with its label                                       | `"บ้านเลขที่ 103"`                                                |
| `village_no`  | หมู่ with its label, `""` when empty                              | `"หมู่ที่ 5"`                                                     |
| `subdistrict` | `ตำบล…`, or `แขวง…` in Bangkok                                    | `"ตำบลนาคูณใหญ่"`                                                 |
| `district`    | `อำเภอ…`, or `เขต…` in Bangkok                                    | `"อำเภอนาหว้า"`                                                   |
| `province`    | `จังหวัด…`, or the bare name for Bangkok                          | `"จังหวัดนครพนม"`                                                 |
| `s01`         | risk groups as Thai text, form order, joined by `,` with no space | `"กลุ่มผู้สูงอายุประเภทติดบ้านติดเตียง,กลุ่มผู้ป่วยโรคเรื้อรัง…"` |

**`s01` text comes from `RISK_GROUP_LABELS` in `payload.ts`, never from `messages/*.json`.**
Those are screen copy: /en would send English, and a translator editing the Thai or
Isan wording would silently change what LEXTECH receives. The duplication with
`th.json` is deliberate. Only the Thai text goes on the wire, so the `rgNN` ids are
internal and can be renumbered — keep the table in step. A label must never contain a
`,`, which is the separator.

Set `NEXT_PUBLIC_API_URL` **and** `NEXT_PUBLIC_CKP_API_KEY` to transmit. Leave either
empty and the payload is built and logged to the console instead — the JSON is exactly
what would be sent, so the wire format can be checked without a live key. A failed send
is logged and swallowed on purpose: the health worker has the result either way.

The questionnaire in `src/lib/assessment/config.ts` is built **from the spec's own
field table**: six questions, ids `q01`-`q06`, scored 3/3/1/1/1/1. A question id
here is the payload field it is sent as, so `src/lib/api/transaction/payload.ts`
needs no mapping table. Keep it that way — if the two ever diverge, add the
mapping in `payload.ts` rather than renaming questions out of step with the spec.

The three questions the payload has no slot for (chronic low-grade fever, a
household TB contact, seven risk factors) were dropped. **Their copy is preserved
under `assessment.questionsArchived` in `messages/*.json`** — restore from there if
LEXTECH widens the payload.

Two things still to confirm with LEXTECH:

1. **Risk bands are ours, not theirs.** The spec defines field values but never
   says which total means low/medium/high. The bands in `config.ts` (0 / 1-2 / 3+)
   carry over the original questionnaire's behaviour.
2. **The spec changes without the history saying so.** Two revisions both said
   "Version 1.0" while scoring and the date format changed; 1.1's history lists only
   "Add API key, Update date format" yet it also added `telemed`, `address` and `s01`,
   and dropped the field table in favour of a single example. Diff any new copy
   against `config.ts` and `payload.ts` before trusting it.

## Gotchas

1. **Next.js 16, not 14/15.** Check `node_modules/next/dist/docs/` before writing
   framework code. `cookies()`, `headers()`, `params`, `searchParams` are Promises.
2. **The Isan strings for the survey screens are still Thai.** `messages/th-x-isan.json`
   was translated before the survey cut; the keys added since carry Thai copy until a
   translator does the dialect pass: `assessment.greeting`, `assessment.respondent`,
   `assessment.riskGroups`, `assessment.result.age`, `assessment.result.recommendationTitle`,
   `assessment.result.nextPerson`, `assessment.result.noRiskGroup`, and in `validation`:
   `ageInvalid`, `phoneInvalid`, `houseNoRequired`, `provinceRequired`,
   `districtRequired`, `subDistrictRequired`.
3. **`NEXT_PUBLIC_*` is inlined at build time.** Changing an env var on Vercel needs a
   redeploy, not a restart. The API key is readable in DevTools — fine for a demo key;
   a production key belongs behind a proxy.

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
- Run `pnpm typecheck && pnpm lint && pnpm format` before considering a change done.

## Local dev

- `pnpm install && pnpm dev` — works with no `.env` at all (payload logged, not sent).
- `cp .env.example .env` and set `NEXT_PUBLIC_API_URL` + `NEXT_PUBLIC_CKP_API_KEY` to
  transmit; `NEXT_PUBLIC_HOSPITAL_PHONE` for the call button on a medium/high result.

## Deployment

Two targets:

- **Vercel** — through Vercel's own GitHub integration, not this repo's workflow. Set
  its `NEXT_PUBLIC_*` as type **Config**: Vercel flags a public prefix on a Secret, and a
  Secret cannot be switched to Config later, only deleted and re-added. Changing one
  needs a redeploy without build cache.
- **OSD VMs** — Docker, via `.github/workflows/`, one branch per environment:

```
PR (any)     ─▶ check: typecheck · lint · format · build                 (ci.yml)
push dev     ─▶ check ─▶ image :dev-sha-xxx      log-only ─▶ dev VM       (deploy.yml)
push staging ─▶ check ─▶ image :staging-sha-xxx  live     ─▶ staging VM
push main    ─▶ check ─▶ image :prod-sha-xxx     live     ─▶ prod VM (not yet)
```

Same Dockerfile for all three; the only difference is the LEXTECH key. **Dev is built
without it**, so it logs the payload and testing there never lands in LEXTECH; staging
and prod carry it. Work flows feature branch → PR into `dev` → merge `dev` into
`staging` → merge `staging` into `main`.

Prod has no VM yet: pushes to `main` still build `:prod-sha-xxx`, but the deploy job
only runs once the repository variable `DEPLOY_PROD` is `true` — set it after a runner
labelled `huangjao-prod` is online, or every push to `main` would wait forever for one.

`deploy.yml` holds the deploy steps once; `ci.yml` calls it with the runner label and
image for the branch. Rollback: revert on the branch and push, or on the VM run
`HUANGJAO_IMAGE=ghcr.io/bossppp/huangjao:<target>-sha-<older> docker compose up -d`.

| VM             | role    | branch    | runner label       | image                  |
| -------------- | ------- | --------- | ------------------ | ---------------------- |
| `<dev-vm>`     | dev     | `dev`     | `huangjao-dev`     | `:dev-sha-…`, log-only |
| `<staging-vm>` | staging | `staging` | `huangjao-staging` | `:staging-sha-…`, live |
| —              | prod    | `main`    | `huangjao-prod`    | `:prod-sha-…`, live    |

**Infrastructure details stay out of this file.** VM addresses, SSH user, VPN, firewall,
public domain, port mappings and per-VM setup commands are in `CLAUDE.local.md`, which
is gitignored. They belong to OSD, not to this repo — never write them into a committed
file, and use the placeholders above when one needs to refer to a VM.

The VMs are reachable only over OSD's VPN, then SSH. OSD's SSH **does not allow port
forwarding**, so `ssh -L` fails with "administratively prohibited". The VPN does not
pass arbitrary ports either, so to open the app from a laptop on the VPN put
`HUANGJAO_BIND=0.0.0.0` and `HUANGJAO_PORT=80` in `~/huangjao/.env` on the VM and
browse to `http://<vm>` (plain http — the service worker will not register there).

On a VM the app lives in `~/huangjao`: `compose.yaml` (overwritten by every deploy) and
a `.env` for per-machine settings (never touched by CI) — `HUANGJAO_BIND`,
`HUANGJAO_PORT`, and `HUANGJAO_IMAGE=ghcr.io/bossppp/huangjao:<target>` so compose can be
run by hand. Without it, compose falls back to `huangjao:local`, which is not in GHCR
and fails on purpose rather than run another environment's image.

GitHub settings the workflow reads (Settings → Secrets and variables → Actions):
variables `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_HOSPITAL_PHONE`, `DEPLOY_PROD`; secret
`NEXT_PUBLIC_CKP_API_KEY` (staging and prod images only). Missing values still build — the image
comes out log-only.
They are baked into the image, so the key can be read from it (`docker history`, and the
JS bundle it serves); hiding it for real needs a server-side proxy route.

The deploy job logs in to GHCR with that run's `GITHUB_TOKEN` and logs out after, so no
long-lived registry credential stays on the VM. Anyone who can push to `main` can run
commands on the VMs through the runners — keep the repo private and `main` protected.

HTTPS is the `tls` service in `compose.yaml`, off unless a VM enables its profile.
Certificates never go in the repo.

Still open with OSD: whether there is a production machine.
