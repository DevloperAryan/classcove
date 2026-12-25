# ClassCove progress

Agent: read this before every task. Update it after each task is tested. Keep it short.

## Current step

Fees Tracker (`/tutor/fees`), Fee Detail (`/tutor/fees/[feeId]`), and Add Payment sheet built and verified (UI only, shared in-memory state); next: Announcements (`/tutor/announcements`), Tutor Settings (`/tutor/settings`), or `/` splash/login

## Done

- Next.js project, shadcn init, packages installed
- Supabase project created and CLI set up
- Stitch designs and logos exported into design/
- `docs/blueprint.md` added
- UI step 1: DESIGN.md tokens in globals.css, Plus Jakarta Sans, next-themes + ThemeToggle, public/logo + Logo, temporary /preview page
- UI step 2 (Part 1): shadcn `base-nova` primitives (updated `button`), form field wrappers (`form-field.tsx`), core components (`card`, `progress-bar`, `chip`, `status-pill`, `search-bar`, `navigation`, `empty-state`, `loading-skeleton`, `error-message`, `confirm-dialog`), and `/preview` showcase
- UI step 2 (Part 2): `PageHeader`, `StatCard`, `BatchCard`, `StudentRow`, `ResponsiveTable`, and `FormSheet` built and showcased on `/preview` (Light & Dark)
- Step 3: responsive Tutor shell (`BottomNav` 5 tabs `<768px`, `SidebarNav` 7 links icon-only `768–1023px` / full `1024px+`) and Student shell under `/s` (`BottomNav` `<768px`, `TopNav` `768px+`), `/tutor/more`, and empty placeholder pages for all routes (including `/tutor/tests/new`, `/tutor/announcements/new`, `/`, `/tutor/login`, `/tutor/setup`, `/s/login`) with `PageHeader` + `EmptyState`
- Step 3 fixes: fixed `cn` custom `font-size` tokens via `createCn` in `src/lib/utils.ts` and updated all 13 `src/components/ui/*` imports; added accessible role-home `Logo` links (`/tutor`, `/s`, `/`) in sidebar, top nav, and mobile `PageHeader`; made `TutorShell`/`StudentShell` Server Components with optimistic active tab state, `prefetch={true}`, and `loading.tsx` skeletons

## To check

- Supabase link succeeded
- Five SQL migrations pushed

## Screens

| Screen                                                             | Phone         | Desktop                                    | Both themes       | Tested        |
| ------------------------------------------------------------------ | ------------- | ------------------------------------------ | ----------------- | ------------- |
| Splash & Login (`/`)                                               | Todo (design) | Todo (adapt)                               | Todo (L+D design) | Placeholder   |
| Tutor Login & Register (`/tutor/login`)                            | Done (adapt)  | Done (design)                              | Yes (L+D)         | Yes (UI only) |
| Student Login (`/s/login`)                                         | Done (design) | Done (adapt)                               | Yes (L+D)         | Yes (UI only) |
| Tutor Setup (`/tutor/setup`)                                       | Done (design) | Done (adapt)                               | Yes (L+D)         | Yes (UI only) |
| Tutor Dashboard (`/tutor`)                                         | Done (design) | Done (design)                              | Yes (L+D)         | Yes (UI only) |
| My Batches (`/tutor/batches`)                                      | Done (design) | Done (self-designed)                       | Yes (L+D)         | Yes (UI only) |
| Batch Details (`/tutor/batches/[batchId]`)                         | Done (design) | Done (self-designed)                       | Yes (L+D)         | Yes (UI only) |
| Create / Edit Batch (`/tutor/batches/new`, `.../edit`)             | Done (design) | Done (dialog + self-designed page/preview) | Yes (L+D)         | Yes (UI only) |
| Students Directory (`/tutor/students`)                             | Done (design) | Done (self-designed)                       | Yes (L+D)         | Yes (UI only) |
| Student Profile — Tutor view (`/tutor/students/[studentId]`)       | Done (design) | Done (self-designed)                       | Yes (L+D)         | Yes (UI only) |
| Add Student (`/tutor/students/new`)                                | Done (design) | Done (self-designed)                       | Yes (L+D)         | Yes (UI only) |
| Tutor More (`/tutor/more`)                                         | Done (list)   | Done (list)                                | Yes               | Yes           |
| Tests & Create Test (`/tutor/tests`, `/tutor/tests/new`)           | Done (design) | Done (self-designed)                       | Yes (L+D)         | Yes (UI only) |
| Enter Marks (`/tutor/tests/[testId]/marks`)                        | Done (design) | Done (self-designed)                       | Yes (L+D)         | Yes (UI only) |
| Test Result View (`/tutor/tests/[testId]`)                         | Done (design) | Done (self-designed)                       | Yes (L+D)         | Yes (UI only) |
| Fees Tracker (`/tutor/fees`)                                       | Done (design) | Done (self-designed)                       | Yes (L+D)         | Yes (UI only) |
| Fee Detail (`/tutor/fees/[feeId]`)                                 | Done (design) | Done (self-designed)                       | Yes (L+D)         | Yes (UI only) |
| Add Payment Sheet (sheet on `/tutor/fees/[feeId]`)                 | Done (design) | Done (dialog, self-designed)               | Yes (L+D)         | Yes (UI only) |
| Announcements (`/tutor/announcements`, `/tutor/announcements/new`) | Todo (design) | Todo (adapt)                               | Todo (L+D design) | Placeholder   |
| Tutor Settings (`/tutor/settings`)                                 | Todo (adapt)  | Todo (adapt)                               | Todo (L+D design) | Placeholder   |
| Student Home (`/s`)                                                | Todo (design) | Todo (design)                              | Todo (L+D design) | Placeholder   |
| Student Results (`/s/results`)                                     | Todo (design) | Todo (adapt)                               | Todo (L+D design) | Placeholder   |
| Result Detail (`/s/results/[resultId]`)                            | Todo (design) | Todo (adapt)                               | Todo (L+D design) | Placeholder   |
| Student Fees (`/s/fees`)                                           | Todo (design) | Todo (adapt)                               | Todo (L+D design) | Placeholder   |
| Student Announcements / Alerts (`/s/alerts`)                       | Todo (design) | Todo (adapt)                               | Todo (L+D design) | Placeholder   |
| My Profile & Batches (`/s/profile`)                                | Todo (design) | Todo (adapt)                               | Todo (L+D design) | Placeholder   |
| Student Settings (`/s/settings`)                                   | Todo (design) | Todo (adapt)                               | Todo (L+D design) | Placeholder   |

## Decisions

- Next.js, Supabase, Tailwind, shadcn/ui
- Mobile first, responsive on all devices
- Logo: Open Book
- Student routes under `/s/*`
- Tutor sidebar has 7 links from 768px+; phone bottom nav has 5 tabs (`More` links to Tests, Announcements, Settings)

- Student login uses Registered Phone + Password (tutor creates accounts and shares password; no student self-registration)
- Tutor register uses Email + Password + Confirm Password (Coaching Name collected only on `/tutor/setup`)
- Real student password reset must run in a server action with `SUPABASE_SECRET_KEY` (server only), only after checking that the logged-in tutor owns this student (`workspace_id` ownership check)

## Known issues

- None yet

## Log (newest first, one line per task)

- 2026-12-25: Built & verified UI-only Fees Tracker (`/tutor/fees`), Fee Detail (`/tutor/fees/[feeId]`), and Add Payment / Add Fee / Edit Fee / Void Payment sheets with self-designed desktop layouts, shared `FeesDemoProvider`, extended `computeFeesTrackerTotals`/`computeFeeProgressPct` helpers in `src/lib/calculations.ts`, zod schemas, `en-IN` rupee formatting, overpayment blocking, `Mark as Paid` confirm dialog, non-destructive void audit trail, and responsive QA polish fixes (`tsc`, `lint`, `build` 33/33, Chrome QA 360px–1440px L+D + re-verification)
- 2026-12-24: Built & verified UI-only Tests (`/tutor/tests`), Create Test (`/tutor/tests/new`), Test Result (`/tutor/tests/[testId]`), and Enter Marks (`/tutor/tests/[testId]/marks`) with self-designed desktop layouts, shared `TestsDemoProvider`, reused `computeTestResults` tie-ranking helper (`1, 2, 2, 4`), week strip/search/batch chips/By date & By batch toggle, numeric-keypad decimal validation, partial save, sticky Save bar above mobile bottom nav, unsaved-changes guard, and responsive QA fixes (`tsc`, `lint`, `build` 33/33, Chrome QA 360px–1440px L+D + focused re-verification)
- 2026-12-24: Added UI-only student password reset (`Reset password` button -> `ConfirmDialog` -> one-time `FormSheet` with sample password + copy buttons on `/tutor/students/[studentId]`; `Forgot password?` inline message on `/s/login`) and noted server-action ownership check requirement in `PROGRESS.md`
- 2026-12-24: Built & verified UI-only Students Directory (`/tutor/students`), Add Student (`/tutor/students/new` with one-time sample credentials & duplicate-phone warning), and Student Profile (`/tutor/students/[studentId]` with Edit Student sheet, current/past batches, tie-ranked test history, voided fee audit history, and relevant announcements) using self-designed desktop layouts (`next typegen`, `tsc`, `eslint`, `build` 33/33, browser QA 360px–1440px L+D + focused re-verification all pass)
- 2026-12-24: Built & verified UI-only My Batches (`/tutor/batches`), Batch Details (`/tutor/batches/[batchId]`), and Create/Edit Batch (`/tutor/batches/new`, `.../edit`) with self-designed desktop layouts, global themed Sonner `<Toaster />` (`top-center` on phone, `bottom-right` on md+), deterministic ID-based batch colors (`getBatchTone`), `startTime`/`endTime` ranges, zod/RHF validation, shared `BatchesDemoProvider`, `ConfirmDialog`, loading/empty states, and QA polish fixes (`tsc`, `lint`, `build` 33/33, Chrome QA 360px–1440px L+D, 6/6 re-verification)
- 2026-12-23: Built & verified UI-only Tutor Dashboard (`/tutor`) with shared consistent `src/lib/sample-data.ts`, `src/lib/format.ts`, `src/lib/calculations.ts`, dashboard assets in `public/images/`, loading/empty preview states (`?state=loading|empty`), and responsive QA fixes (`tsc`, `lint`, `build`, Chrome QA 360px–1440px L+D, Lighthouse A11y/BP/Agentic 100)
- 2026-12-23: Built & verified UI-only `/tutor/login` (with Register + Forgot Password sheet), `/tutor/setup` (live desktop preview + photo picker), and `/s/login` (Phone + Password); fixed dark-mode `Checkbox` checked specificity, mobile Coaching Photo wrap, tablet spacing, non-breaking `₹`, and semantic preview links (`tsc`, `lint`, `build`, Lighthouse 100s, Chrome QA across 360px–1440px L+D)
- 2026-12-23: Completed UI Step 2 Part 2 (`StatCard`, `BatchCard`, `StudentRow`, `ResponsiveTable`, `FormSheet`) on `/preview` and marked Steps 2 & 3 complete in `PROGRESS.md`
- 2026-12-23: Closed Step 3 with fixes: `createCn` custom font-size config + 13 `ui/*` imports, role-home `Logo` links, Server Component shells + optimistic active tab + `prefetch` + `loading.tsx`, and updated `PROGRESS.md` (`/s/*` routes + pending Step 2 feature components)
- 2026-12-23: Built Step 3 app layouts (`TutorShell`, `StudentShell`), `PageHeader`, `/tutor/more`, and empty placeholder pages for all routes (33/33 build + HTTP 200 verified)
- 2026-12-23: Added shadcn primitives (`base-nova`), updated `button.tsx`, built Part 1 core components + form field wrappers, and showcased on `/preview` (tsc, lint, build, /preview HTTP 200 verified)
- 2026-12-23: Added DESIGN.md tokens, Plus Jakarta Sans, next-themes + ThemeToggle, public/logo + Logo, and /preview (tsc, lint, build, /preview HTTP 200 verified)
