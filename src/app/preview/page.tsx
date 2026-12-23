import { Logo } from "@/components/logo";
import { PreviewFeatureShowcase } from "@/components/preview-feature-showcase";
import { PreviewShowcase } from "@/components/preview-showcase";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

const SURFACE_TOKENS = [
  {
    name: "background",
    role: "Page canvas",
    classes: "bg-background text-on-background border border-outline",
  },
  {
    name: "surface",
    role: "Elevated cards & sheets",
    classes: "bg-surface text-on-surface border border-outline/60 shadow-card",
  },
  {
    name: "surface-subtle",
    role: "Inputs, chips & nested wells",
    classes: "bg-surface-subtle text-on-surface-subtle border border-outline/50",
  },
  {
    name: "icon-surface",
    role: "Circular icon button container",
    classes: "bg-icon-surface text-on-icon-surface border border-outline/60 shadow-card",
  },
  {
    name: "primary",
    role: "Primary CTA & active nav pill",
    classes: "bg-primary text-on-primary",
  },
  {
    name: "on-surface-muted",
    role: "Secondary metadata & subtitles",
    classes: "bg-surface text-on-surface-muted border border-outline/60",
  },
] as const;

const PASTEL_CARDS = [
  {
    name: "pastel-lavender",
    title: "Batches",
    metric: "6",
    note: "4 Classes today",
    classes: "bg-pastel-lavender text-on-pastel-lavender",
  },
  {
    name: "pastel-mint",
    title: "Students",
    metric: "84",
    note: "Active learners",
    classes: "bg-pastel-mint text-on-pastel-mint",
  },
  {
    name: "pastel-mustard",
    title: "Pending Fees",
    metric: "₹32.5k",
    note: "11 students due",
    classes: "bg-pastel-mustard text-on-pastel-mustard",
  },
  {
    name: "pastel-peach",
    title: "MATH10-A",
    metric: "Class 10 Math",
    note: "Mon, Wed, Fri · 5:00 PM",
    classes: "bg-pastel-peach text-on-pastel-peach",
  },
] as const;

const STATUS_PILLS = [
  {
    label: "Paid",
    token: "status-paid",
    classes: "bg-status-paid-bg text-status-paid",
  },
  {
    label: "Partial",
    token: "status-partial",
    classes: "bg-status-partial-bg text-status-partial",
  },
  {
    label: "Unpaid",
    token: "status-unpaid",
    classes: "bg-status-unpaid-bg text-status-unpaid",
  },
  {
    label: "Not Set",
    token: "status-unset",
    classes: "bg-status-unset-bg text-status-unset",
  },
] as const;

const TYPE_STYLES = [
  {
    token: "display-lg",
    spec: "32px / 38px · 800 · -0.5px",
    className: "text-display-lg",
    sample: "Let's Teach Today!",
  },
  {
    token: "headline-lg",
    spec: "28px / 34px · 700 · -0.4px",
    className: "text-headline-lg",
    sample: "Bright Academy",
  },
  {
    token: "title-lg",
    spec: "20px / 26px · 700 · -0.2px",
    className: "text-title-lg",
    sample: "Class 10 Mathematics",
  },
  {
    token: "title-md",
    spec: "18px / 24px · 600 · -0.1px",
    className: "text-title-md",
    sample: "Recent Tests & Results",
  },
  {
    token: "body-lg",
    spec: "15px / 22px · 500 · 0px",
    className: "text-body-lg",
    sample: "Extra revision from 10:00 AM to 12:00 PM for board exam prep.",
  },
  {
    token: "body-md",
    spec: "14px / 20px · 400 · 0px",
    className: "text-body-md",
    sample: "Mon, Wed, Fri · 5:00–6:30 PM · 26 Students enrolled.",
  },
  {
    token: "label-lg",
    spec: "14px / 18px · 600 · 0px",
    className: "text-label-lg",
    sample: "Add Payment · Save Student",
  },
  {
    token: "label-sm",
    spec: "12px / 16px · 500 · 0.1px",
    className: "text-label-sm",
    sample: "MATH10-A · Due 25 Dec 2026",
  },
] as const;

const RADII_SCALE = [
  { token: "rounded-sm", px: "12px", className: "rounded-sm" },
  { token: "rounded", px: "16px (DEFAULT)", className: "rounded" },
  { token: "rounded-md", px: "20px", className: "rounded-md" },
  { token: "rounded-lg", px: "24px", className: "rounded-lg" },
  { token: "rounded-xl", px: "28px", className: "rounded-xl" },
  { token: "rounded-2xl", px: "32px", className: "rounded-2xl" },
  { token: "rounded-full", px: "9999px", className: "rounded-full" },
] as const;

export default function PreviewPage() {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background text-on-background">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-5 py-6 md:px-8 md:py-8">
        {/* Header: Logo + Theme Controls */}
        <header className="flex flex-col gap-4 rounded-xl border border-outline/60 bg-surface p-5 shadow-card md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <Logo variant="icon" size="md" preload />
            <Logo variant="full" size="md" preload />
            <span className="rounded-full bg-surface-subtle px-3 py-1 text-label-sm text-on-surface-muted">
              Token Preview
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ThemeToggle variant="segmented" className="w-full sm:w-auto" />
            <ThemeToggle variant="icon" />
          </div>
        </header>

        {/* Brand Logo Sizes */}
        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <h1 className="text-headline-lg text-on-background">
              Design Tokens &amp; Brand
            </h1>
            <span className="text-label-sm text-on-surface-muted">
              Temporary /preview
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-lg border border-outline/60 bg-surface p-5 shadow-card md:grid-cols-2">
            <div className="flex flex-col gap-3">
              <p className="text-label-sm text-on-surface-muted">
                Full Wordmark (Light &amp; Dark auto-switch)
              </p>
              <div className="flex flex-wrap items-center gap-5">
                <Logo variant="full" size="sm" />
                <Logo variant="full" size="md" />
                <Logo variant="full" size="lg" />
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <p className="text-label-sm text-on-surface-muted">
                App Icon Mark
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Logo variant="icon" size="sm" />
                <Logo variant="icon" size="md" />
                <Logo variant="icon" size="lg" />
                <Button className="min-h-11 rounded-full px-5 text-label-lg">
                  Primary Button
                </Button>
                <Button
                  variant="secondary"
                  className="min-h-11 rounded-full px-5 text-label-lg"
                >
                  Secondary
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Core Surface & Ink Colors */}
        <section className="flex flex-col gap-3">
          <h2 className="text-title-lg">Surfaces, Ink &amp; Outline</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SURFACE_TOKENS.map((item) => (
              <div
                key={item.name}
                className={`flex min-h-24 flex-col justify-between rounded-md p-4 ${item.classes}`}
              >
                <span className="text-label-lg">{item.name}</span>
                <span className="text-label-sm opacity-80">{item.role}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Pastel Hero Cards */}
        <section className="flex flex-col gap-3">
          <h2 className="text-title-lg">Pastel Hero Cards</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PASTEL_CARDS.map((card) => (
              <div
                key={card.name}
                className={`flex flex-col justify-between gap-2 rounded-lg p-5 ${card.classes}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-label-sm opacity-80">{card.title}</span>
                  <span className="rounded-full bg-surface/60 px-2.5 py-0.5 text-label-sm text-on-surface">
                    {card.name}
                  </span>
                </div>
                <p className="text-display-lg tabular-nums">{card.metric}</p>
                <p className="text-body-md opacity-80">{card.note}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Semantic Status Pills, Links & Progress Bars */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-title-lg">Status Pills, Links &amp; Progress</h2>
            <a
              href="#typography"
              className="inline-flex min-h-11 items-center text-label-lg text-link hover:underline"
            >
              See all
            </a>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-lg border border-outline/60 bg-surface p-5 shadow-card">
              <p className="text-label-lg">Fee Status Pills</p>
              <div className="flex flex-wrap gap-2.5">
                {STATUS_PILLS.map((pill) => (
                  <span
                    key={pill.token}
                    className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-label-sm font-semibold ${pill.classes}`}
                  >
                    <span>{pill.label}</span>
                    <span className="opacity-70">({pill.token})</span>
                  </span>
                ))}
              </div>
              <p className="text-body-md text-on-surface-muted">
                Reserved strictly for fee states; every pill displays its text
                label.
              </p>
            </div>

            <div className="flex flex-col gap-4 rounded-lg border border-outline/60 bg-surface p-5 shadow-card">
              <div className="flex items-center justify-between">
                <span className="text-label-lg">
                  Standard Card Progress (progress-mint)
                </span>
                <span className="text-label-lg tabular-nums">78%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                <div className="h-full w-[78%] rounded-full bg-progress-mint" />
              </div>

              <div className="flex flex-col gap-2 rounded-md bg-pastel-mustard p-4 text-on-pastel-mustard">
                <div className="flex items-center justify-between">
                  <span className="text-label-lg">
                    Mustard Card Progress (progress-mustard)
                  </span>
                  <span className="text-label-lg tabular-nums">52%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-on-pastel-mustard/15">
                  <div className="h-full w-[52%] rounded-full bg-progress-mustard" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Typography Scale */}
        <section id="typography" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-title-lg">
              Typography (Plus Jakarta Sans + tabular-nums)
            </h2>
            <span className="text-label-lg tabular-nums text-on-surface-muted">
              ₹1,45,000 · 46 / 50 · Rank #1
            </span>
          </div>

          <div className="flex flex-col divide-y divide-outline rounded-lg border border-outline/60 bg-surface shadow-card">
            {TYPE_STYLES.map((item) => (
              <div
                key={item.token}
                className="flex flex-col gap-1.5 p-5 md:flex-row md:items-baseline md:justify-between md:gap-6"
              >
                <div className="flex shrink-0 flex-col gap-0.5 md:w-56">
                  <span className="text-label-lg text-on-surface">
                    {item.token}
                  </span>
                  <span className="text-label-sm text-on-surface-muted">
                    {item.spec}
                  </span>
                </div>
                <p className={`${item.className} tabular-nums text-on-surface`}>
                  {item.sample}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Shape & Radii Scale */}
        <section className="flex flex-col gap-3 pb-4">
          <h2 className="text-title-lg">Shape Radii &amp; Card Shadow</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {RADII_SCALE.map((radius) => (
              <div
                key={radius.token}
                className={`flex min-h-28 flex-col items-start justify-between border border-outline bg-surface p-4 shadow-card ${radius.className}`}
              >
                <span className="text-label-lg">{radius.token}</span>
                <span className="text-label-sm text-on-surface-muted">
                  {radius.px}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Part 1: Primitives & Core Components */}
        <section className="flex flex-col gap-4 border-t border-outline pt-6 pb-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-headline-lg text-on-background">
                Part 1: Primitives &amp; Core Components
              </h2>
              <p className="text-body-md text-on-surface-muted">
                Reusable primitives, form wrappers, navigation, and feedback
                states.
              </p>
            </div>
          </div>

          <PreviewShowcase />
        </section>

        {/* Part 2: Feature Components */}
        <section className="flex flex-col gap-4 border-t border-outline pt-6 pb-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-headline-lg text-on-background">
                Part 2: Feature Components
              </h2>
              <p className="text-body-md text-on-surface-muted">
                StatCard, BatchCard, StudentRow, ResponsiveTable, and FormSheet
                in Light and Dark themes.
              </p>
            </div>
          </div>

          <PreviewFeatureShowcase />
        </section>
      </div>
    </div>
  );
}
