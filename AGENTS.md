# ClassCove - agent instructions

Project: multi-tenant tuition management app for Indian tutors.
Stack: Next.js App Router, TypeScript, Tailwind, shadcn/ui, Supabase,
React Query, zod, react-hook-form.

## Read before every task

- PROGRESS.md (current step and what is done)
- design/DESIGN.md (colors, type, responsive rules, components)
- The screen.png and code.html of the screens you are building, in
  design/mobile and design/desktop
- docs/blueprint.md for product behaviour. If it is missing, tell me.

Update PROGRESS.md after a task is tested.

## Design rules

- Match the screenshots for layout and spacing. Follow DESIGN.md for colors,
  contrast and behaviour.
- code.html is a reference only. Never paste raw Stitch HTML; rebuild each
  screen as reusable React components.
- Where a desktop design is missing, adapt the phone design using the
  Responsive behaviour rules in DESIGN.md. Ask before inventing new screens.

## Product rules

- Roles: tutor and student only. One student profile can be in many batches.
- Fees are an offline ledger of payment entries. No online payments in V1.
- Wrong payments are voided with a reason, never deleted.
- Rank uses ties like 1, 2, 2, 4. Percentage is calculated automatically.

## Security rules (never break)

- Every table except workspaces has workspace_id. Isolation is enforced with
  Supabase RLS.
- Every new table needs RLS, policies and explicit grants in the same migration.
- Tutor A must never see Tutor B data. Students see only their own rows.
- Use NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (browser and server) and
  SUPABASE_SECRET_KEY (server only). Do not use the legacy anon or
  service_role keys. The secret key acts as the service_role database role.
- Never commit .env files or print secret values.
- Validate every input with zod on the server, not only in the form.
- Do not run database reset or push commands without my approval.

## UI rules

- Mobile first: build the 390px phone layout first, then scale up with
  Tailwind breakpoints (md tablet, lg desktop).
- Every screen works from 360px to 1440px wide, no horizontal scroll.
- Touch targets at least 44px. Tables become stacked cards on mobile.
- Light and Dark themes via next-themes and design tokens, no hard-coded hex
  in components.
- Every list has loading, empty and error states.

## Working style

- One feature at a time. Make a plan first and wait for approval.
- Do not edit unrelated files. Explain what changed.
- Ask before installing new packages.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
