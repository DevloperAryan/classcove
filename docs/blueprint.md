# ClassCove V1 blueprint

A mobile-first tuition management web app (classcove.in). Each tutor gets a private, branded "coaching office" with their own students, batches, tests, fees and announcements. One shared app, fully isolated data.

## Decisions since V1

- Name ClassCove; logo "Open Book".
- Next.js, Tailwind, shadcn/ui, React Query, Supabase.
- Responsive on all devices, phone first. Light, Dark and System themes.
- Look and layout: design/DESIGN.md and the exported screens.

## Roles

- **Tutor:** owns one workspace. Manages batches, students, tests, fees, announcements and the coaching identity.
- **Student:** read only. Sees own profile, batches, results, rank, fees, announcements and the tutor's identity. Never sees another student's details, marks or fees.

## Coaching identity and onboarding

Fields: coaching name, tutor name, contact number, profile or coaching picture, optional short description. Only the tutor edits them. Flow: create account, set identity, land on dashboard, create a batch, add students.
The tutor creates student accounts. How login details are delivered is not decided: ask before building it.

## Tutor navigation

Dashboard, My Batches, Students Directory, Tests and Marks, Fees Tracker, Announcements, Settings.

## Dashboard

Total active batches, total unique students, total pending fees; batches with code and student count; quick actions (Add Student, Create Batch, Create Test); recent tests; pending balances; recent announcements.

## Batches

Name, unique code (e.g. MATH10-A), subjects, days, timing, student count. Detail page: info, students, tests, add or remove students, edit.

## Students

One global profile per student per workspace; membership links it to many batches. Directory search: name, student ID, phone. Filters: batch, fee status. Profile: name, picture, phone, optional email and address, ID, current and past batches, test history, fees, announcements. Removing a student from a batch keeps the profile.

## Tests and results

Test: name, subject, batch, maximum marks, date, optional topic. Marks can be entered partly and edited later. A student can be marked absent; remarks are optional. Percentage is automatic. Rank is within the test's batch, ties as 1, 2, 2, 4. Performance view: tests attempted, average, highest, lowest, rank history, by subject.

## Fees (offline ledger, no online payments)

- Record: title or period, total, due date. Payments: amount, date, note, optional mode.
- Paid total, pending balance and last payment date are calculated.
- Status: Paid (nothing pending), Partial, Unpaid (nothing recorded), Not Set (no fee configured).
- Mark as Paid records the exact pending amount.
- No overpayment. Corrections void a payment with a reason; history is never deleted.
- Changing a total keeps the payment history.
- Tracker: Total Due, Collected, Pending; filters; search; sort by pending or due date.

## Announcements

Title, message, audience (one batch or all students). Students see those meant for them.

## Empty states and edge cases

Friendly message and action for: no batches, students, tests, payments, announcements or search results. Handle: students in several batches, empty batches, unfinished marks, absences, ties, partial payments, fee edits after payments.

## Not in V1

Attendance, study material, homework, online payments, parent role, WhatsApp, push notifications, live classes, native app, student self-registration.

## Guardrails

Workspace isolation is enforced in the database, not only the UI. Destructive actions need confirmation. Fee and marks edits keep history where practical.

## Success test

A tutor can set up their identity, create a batch, add students, run a test, enter marks, track fees and announce, without spreadsheets. A student can quickly see their tutor, batches, balance, results, rank and announcements.
