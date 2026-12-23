import * as React from "react";
import {
  Card as ShadcnCard,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type PastelTone = "lavender" | "mustard" | "mint" | "peach";
export type CardVariant = "elevated" | "pastel" | "list-row";

const PASTEL_TONE_CLASSES: Record<PastelTone, string> = {
  lavender: "bg-pastel-lavender text-on-pastel-lavender border-transparent shadow-none",
  mustard: "bg-pastel-mustard text-on-pastel-mustard border-transparent shadow-none",
  mint: "bg-pastel-mint text-on-pastel-mint border-transparent shadow-none",
  peach: "bg-pastel-peach text-on-pastel-peach border-transparent shadow-none",
};

export interface CardProps extends React.ComponentProps<typeof ShadcnCard> {
  variant?: CardVariant;
  tone?: PastelTone;
  interactive?: boolean;
  disabled?: boolean;
}

/**
 * ClassCove surface card supporting elevated, pastel hero, and list-row variants.
 */
export function Card({
  variant = "elevated",
  tone = "lavender",
  interactive = false,
  disabled = false,
  className,
  ...props
}: CardProps) {
  const variantClasses =
    variant === "pastel"
      ? cn("rounded-2xl py-5", PASTEL_TONE_CLASSES[tone])
      : variant === "list-row"
        ? "rounded-lg border border-outline/60 bg-surface py-4 text-on-surface shadow-card"
        : "rounded-lg border border-outline/60 bg-surface py-5 text-on-surface shadow-card";

  return (
    <ShadcnCard
      aria-disabled={disabled || undefined}
      className={cn(
        variantClasses,
        interactive &&
          !disabled &&
          "transition-[transform,box-shadow,background-color] duration-[var(--duration-state-change)] ease-state-change hover:-translate-y-0.5 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background",
        disabled && "pointer-events-none opacity-55",
        className
      )}
      {...props}
    />
  );
}

export {
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
};
