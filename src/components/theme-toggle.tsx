"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

type ThemeChoice = (typeof THEME_OPTIONS)[number]["value"];

const subscribe = () => () => {};

function useMounted() {
  return React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}

export interface ThemeToggleProps {
  /** "segmented" matches the 3-way Light/Dark/System pill control; "icon" is a compact header button. */
  variant?: "segmented" | "icon";
  disabled?: boolean;
  className?: string;
}

/**
 * Switches between Light, Dark, and System themes using next-themes.
 */
export function ThemeToggle({
  variant = "segmented",
  disabled = false,
  className,
}: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();

  const activeTheme: ThemeChoice =
    mounted && (theme === "light" || theme === "dark" || theme === "system")
      ? theme
      : "system";

  if (variant === "icon") {
    const currentIndex = THEME_OPTIONS.findIndex((o) => o.value === activeTheme);
    const nextOption = THEME_OPTIONS[(currentIndex + 1) % THEME_OPTIONS.length];
    const ActiveIcon =
      THEME_OPTIONS.find((o) => o.value === activeTheme)?.icon ?? Monitor;

    return (
      <button
        type="button"
        disabled={disabled || !mounted}
        onClick={() => setTheme(nextOption.value)}
        aria-label={`Theme: ${activeTheme}. Switch to ${nextOption.label}`}
        title={`Theme: ${activeTheme} (click for ${nextOption.label})`}
        className={cn(
          "inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-outline/70 bg-icon-surface text-on-icon-surface shadow-card transition-colors duration-[var(--duration-state-change)] ease-state-change hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50",
          className
        )}
      >
        <ActiveIcon className="size-5" aria-hidden="true" />
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label="Appearance theme"
      className={cn(
        "inline-grid grid-cols-3 gap-1 rounded-full border border-outline/60 bg-background p-1",
        className
      )}
    >
      {THEME_OPTIONS.map(({ value, label, icon: Icon }) => {
        const isSelected = mounted && activeTheme === value;

        return (
          <button
            key={value}
            type="button"
            disabled={disabled || !mounted}
            aria-pressed={isSelected}
            onClick={() => setTheme(value)}
            className={cn(
              "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-3.5 text-label-sm font-semibold transition-colors duration-[var(--duration-state-change)] ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:pointer-events-none disabled:opacity-50",
              isSelected
                ? "bg-primary text-on-primary"
                : "bg-transparent text-on-surface-muted hover:text-on-surface"
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
