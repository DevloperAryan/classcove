# ClassCove progress

Agent: read this before every task. Update it after each task is tested. Keep it short.

## Current step
UI step 2 Part 1 complete (primitives & core components on /preview); ready for Part 2 feature components

## Done
- Next.js project, shadcn init, packages installed
- Supabase project created and CLI set up
- Stitch designs and logos exported into design/
- `docs/blueprint.md` added
- UI step 1: DESIGN.md tokens in globals.css, Plus Jakarta Sans, next-themes + ThemeToggle, public/logo + Logo, temporary /preview page
- UI step 2 (Part 1): shadcn `base-nova` primitives (updated `button`), form field wrappers (`form-field.tsx`), core components (`card`, `progress-bar`, `chip`, `status-pill`, `search-bar`, `navigation`, `empty-state`, `loading-skeleton`, `error-message`, `confirm-dialog`), and `/preview` showcase

## To check
- Supabase link succeeded
- Five SQL migrations pushed

## Screens
| Screen | Phone | Desktop | Both themes | Tested |
|---|---|---|---|---|
| Splash & Login (`/`) | Todo (design) | Todo (adapt) | Todo (L+D design) | No |
| Tutor Login & Register (`/tutor/login`) | Todo (adapt) | Todo (design) | Todo (L+D design) | No |
| Student Login (`/student/login`) | Todo (design) | Todo (adapt) | Todo (L+D design) | No |
| Tutor Setup (`/tutor/setup`) | Todo (design) | Todo (adapt) | Todo (L+D design) | No |
| Tutor Dashboard (`/tutor`) | Todo (design) | Todo (design) | Todo (L+D design) | No |
| My Batches (`/tutor/batches`) | Todo (design) | Todo (adapt) | Todo (L+D design) | No |
| Batch Details (`/tutor/batches/[batchId]`) | Todo (design) | Todo (adapt) | Todo (L+D design) | No |
| Create / Edit Batch (`/tutor/batches/new`, `.../edit`) | Todo (design) | Todo (dialog/adapt) | Todo (L+D design) | No |
| Students Directory (`/tutor/students`) | Todo (design) | Todo (adapt) | Todo (L+D design) | No |
| Student Profile — Tutor view (`/tutor/students/[studentId]`) | Todo (design) | Todo (adapt) | Todo (L+D design) | No |
| Add Student (`/tutor/students/new`) | Todo (design) | Todo (dialog/adapt) | Todo (L+D design) | No |
| Tests & Create Test (`/tutor/tests`) | Todo (design) | Todo (adapt) | Todo (L+D design) | No |
| Enter Marks (`/tutor/tests/[testId]/marks`) | Todo (design) | Todo (adapt) | Todo (L+D design) | No |
| Test Result View (`/tutor/tests/[testId]`) | Todo (design) | Todo (adapt) | Todo (L+D design) | No |
| Fees Tracker (`/tutor/fees`) | Todo (design) | Todo (adapt) | Todo (L+D design) | No |
| Fee Detail (`/tutor/fees/[feeId]`) | Todo (design) | Todo (adapt) | Todo (L+D design) | No |
| Add Payment Sheet (sheet on `/tutor/fees/[feeId]`) | Todo (design) | Todo (dialog) | Todo (L+D design) | No |
| Announcements (`/tutor/announcements`) | Todo (design) | Todo (adapt) | Todo (L+D design) | No |
| Student Home (`/student`) | Todo (design) | Todo (design) | Todo (L+D design) | No |
| Student Results (`/student/results`) | Todo (design) | Todo (adapt) | Todo (L+D design) | No |
| Result Detail (`/student/results/[resultId]`) | Todo (design) | Todo (adapt) | Todo (L+D design) | No |
| Student Fees (`/student/fees`) | Todo (design) | Todo (adapt) | Todo (L+D design) | No |
| Student Announcements / Alerts (`/student/alerts`) | Todo (design) | Todo (adapt) | Todo (L+D design) | No |
| My Profile & Batches (`/student/profile`) | Todo (design) | Todo (adapt) | Todo (L+D design) | No |
| Student Settings (`/student/settings`) | Todo (design) | Todo (adapt) | Todo (L+D design) | No |

## Decisions
- Next.js, Supabase, Tailwind, shadcn/ui
- Mobile first, responsive on all devices
- Logo: Open Book

## Known issues
- None yet

## Log (newest first, one line per task)
- 2026-12-23: Added shadcn primitives (`base-nova`), updated `button.tsx`, built Part 1 core components + form field wrappers, and showcased on `/preview` (tsc, lint, build, /preview HTTP 200 verified)
- 2026-12-23: Added DESIGN.md tokens, Plus Jakarta Sans, next-themes + ThemeToggle, public/logo + Logo, and /preview (tsc, lint, build, /preview HTTP 200 verified)
