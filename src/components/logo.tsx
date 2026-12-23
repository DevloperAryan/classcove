import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

const FULL_SIZE_CLASSES = {
  sm: "h-7 w-auto",
  md: "h-9 w-auto",
  lg: "h-12 w-auto",
} as const;

const ICON_SIZE_CLASSES = {
  sm: "size-8",
  md: "size-10",
  lg: "size-14",
} as const;

export interface LogoProps {
  /** "full" renders the horizontal wordmark + open-book mark; "icon" renders the rounded square app icon. */
  variant?: "full" | "icon";
  size?: "sm" | "md" | "lg";
  preload?: boolean;
  href?: string;
  ariaLabel?: string;
  className?: string;
}

/**
 * Renders the ClassCove brand mark from public/logo without recoloring or redrawing.
 * When `href` is provided, wraps the mark in an accessible next/link.
 */
export function Logo({
  variant = "full",
  size = "md",
  preload = false,
  href,
  ariaLabel = "ClassCove home",
  className,
}: LogoProps) {
  const imageAlt = href ? "" : "ClassCove";

  const content =
    variant === "icon" ? (
      <Image
        src="/logo/classcove-app-icon.svg"
        alt={imageAlt}
        width={56}
        height={56}
        preload={preload}
        className={cn(ICON_SIZE_CLASSES[size], "rounded-sm object-contain")}
      />
    ) : (
      <>
        <Image
          src="/logo/classcove-logo-light.png"
          alt={imageAlt}
          width={320}
          height={90}
          preload={preload}
          className={cn(FULL_SIZE_CLASSES[size], "object-contain dark:hidden")}
        />
        <Image
          src="/logo/classcove-logo-dark.png"
          alt={imageAlt}
          width={320}
          height={90}
          preload={preload}
          className={cn(
            FULL_SIZE_CLASSES[size],
            "hidden object-contain dark:block"
          )}
        />
      </>
    );

  if (href) {
    return (
      <Link
        href={href}
        prefetch={true}
        aria-label={ariaLabel}
        className={cn(
          "inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-sm outline-none transition-opacity duration-[var(--duration-state-change)] ease-state-change hover:opacity-85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          className
        )}
      >
        {content}
      </Link>
    );
  }

  return (
    <span className={cn("inline-flex shrink-0 items-center", className)}>
      {content}
    </span>
  );
}
