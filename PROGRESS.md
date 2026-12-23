# ClassCove progress

Agent: read this before every task. Update it after each task is tested. Keep it short.

## Current step
Step 3 complete (app layouts, navigation, placeholders, and fixes); next: remaining Step 2 feature components (`StatCard`, `BatchCard`, `StudentRow`, `ResponsiveTable`, `FormSheet`)

## Done
- Next.js project, shadcn init, packages installed
- Supabase project created and CLI set up
- Stitch designs and logos exported into design/
- `docs/blueprint.md` added
- UI step 1: DESIGN.md tokens in globals.css, Plus Jakarta Sans, next-themes + ThemeToggle, public/logo + Logo, temporary /preview page
- UI step 2 (Part 1): shadcn `base-nova` primitives (updated `button`), form field wrappers (`form-field.tsx`), core components (`card`, `progress-bar`, `chip`, `status-pill`, `search-bar`, `navigation`, `empty-state`, `loading-skeleton`, `error-message`, `confirm-dialog`), and `/preview` showcase
- UI step 2 (Part 2, partial): `PageHeader` built
- Step 3: responsive Tutor shell (`BottomNav` 5 tabs `<768px`, `SidebarNav` 7 links icon-only `768–1023px` / full `1024px+`) and Student shell under `/s` (`BottomNav` `<768px`, `TopNav` `768px+`), `/tutor/more`, and empty placeholder pages for all routes (including `/tutor/tests/new`, `/tutor/announcements/new`, `/`, `/tutor/login`, `/tutor/setup`, `/s/login`) with `PageHeader` + `EmptyState`
- Step 3 fixes: fixed `cn` custom `font-size` tokens via `createCn` in `src/lib/utils.ts` and updated all 13 `src/components/ui/*` imports; added accessible role-home `Logo` links (`/tutor`, `/s`, `/`) in sidebar, top nav, and mobile `PageHeader`; made `TutorShell`/`StudentShell` Server Components with optimistic active tab state, `prefetch={true}`, and `loading.tsx` skeletons

## Pending Step 2 feature components
- `StatCard`
- `BatchCard`
- `StudentRow`
- `ResponsiveTable`
- `FormSheet`

## To check
- Supabase link succeeded
- Five SQL migrations pushed

## Screens
| Screen | Phone | Desktop | Both themes | Tested |
|---|---|---|---|---|
| Splash & Login (`/`) | Todo (design) | Todo (adapt) | Todo (L+D design) | Placeholder |
| Tutor Login & Register (`/tutor/login`) | Todo (adapt) | Todo (design) | Todo (L+D design) | Placeholder |
| Student Login (`/s/login`) | Todo (design) | Todo (adapt) | Todo (L+D design) | Placeholder |
| Tutor Setup (`/tutor/setup`) | Todo (design) | Todo (adapt) | Todo (L+D design) | Placeholder |
| Tutor Dashboard (`/tutor`) | Todo (design) | Todo (design) | Todo (L+D design) | Placeholder |
| My Batches (`/tutor/batches`) | Todo (design) | Todo (adapt) | Todo (L+D design) | Placeholder |
| Batch Details (`/tutor/batches/[batchId]`) | Todo (design) | Todo (adapt) | Todo (L+D design) | Placeholder |
| Create / Edit Batch (`/tutor/batches/new`, `.../edit`) | Todo (design) | Todo (dialog/adapt) | Todo (L+D design) | Placeholder |
| Students Directory (`/tutor/students`) | Todo (design) | Todo (adapt) | Todo (L+D design) | Placeholder |
| Student Profile — Tutor view (`/tutor/students/[studentId]`) | Todo (design) | Todo (adapt) | Todo (L+D design) | Placeholder |
| Add Student (`/tutor/students/new`) | Todo (design) | Todo (dialog/adapt) | Todo (L+D design) | Placeholder |
| Tutor More (`/tutor/more`) | Done (list) | Done (list) | Yes | Yes |
| Tests & Create Test (`/tutor/tests`, `/tutor/tests/new`) | Todo (design) | Todo (adapt) | Todo (L+D design) | Placeholder |
| Enter Marks (`/tutor/tests/[testId]/marks`) | Todo (design) | Todo (adapt) | Todo (L+D design) | Placeholder |
| Test Result View (`/tutor/tests/[testId]`) | Todo (design) | Todo (adapt) | Todo (L+D design) | Placeholder |
| Fees Tracker (`/tutor/fees`) | Todo (design) | Todo (adapt) | Todo (L+D design) | Placeholder |
| Fee Detail (`/tutor/fees/[feeId]`) | Todo (design) | Todo (adapt) | Todo (L+D design) | Placeholder |
| Add Payment Sheet (sheet on `/tutor/fees/[feeId]`) | Todo (design) | Todo (dialog) | Todo (L+D design) | No |
| Announcements (`/tutor/announcements`, `/tutor/announcements/new`) | Todo (design) | Todo (adapt) | Todo (L+D design) | Placeholder |
| Tutor Settings (`/tutor/settings`) | Todo (adapt) | Todo (adapt) | Todo (L+D design) | Placeholder |
| Student Home (`/s`) | Todo (design) | Todo (design) | Todo (L+D design) | Placeholder |
| Student Results (`/s/results`) | Todo (design) | Todo (adapt) | Todo (L+D design) | Placeholder |
| Result Detail (`/s/results/[resultId]`) | Todo (design) | Todo (adapt) | Todo (L+D design) | Placeholder |
| Student Fees (`/s/fees`) | Todo (design) | Todo (adapt) | Todo (L+D design) | Placeholder |
| Student Announcements / Alerts (`/s/alerts`) | Todo (design) | Todo (adapt) | Todo (L+D design) | Placeholder |
| My Profile & Batches (`/s/profile`) | Todo (design) | Todo (adapt) | Todo (L+D design) | Placeholder |
| Student Settings (`/s/settings`) | Todo (design) | Todo (adapt) | Todo (L+D design) | Placeholder |

## Decisions
- Next.js, Supabase, Tailwind, shadcn/ui
- Mobile first, responsive on all devices
- Logo: Open Book
- Student routes under `/s/*`
- Tutor sidebar has 7 links from 768px+; phone bottom nav has 5 tabs (`More` links to Tests, Announcements, Settings)

## Known issues
- None yet

## Log (newest first, one line per task)
- 2026-12-23: Closed Step 3 with fixes: `createCn` custom font-size config + 13 `ui/*` imports, role-home `Logo` links, Server Component shells + optimistic active tab + `prefetch` + `loading.tsx`, and updated `PROGRESS.md` (`/s/*` routes + pending Step 2 feature components)
- 2026-12-23: Built Step 3 app layouts (`TutorShell`, `StudentShell`), `PageHeader`, `/tutor/more`, and empty placeholder pages for all routes (33/33 build + HTTP 200 verified)
- 2026-12-23: Added shadcn primitives (`base-nova`), updated `button.tsx`, built Part 1 core components + form field wrappers, and showcased on `/preview` (tsc, lint, build, /preview HTTP 200 verified)
- 2026-12-23: Added DESIGN.md tokens, Plus Jakarta Sans, next-themes + ThemeToggle, public/logo + Logo, and /preview (tsc, lint, build, /preview HTTP 200 verified)
