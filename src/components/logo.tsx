import Image from "next/image";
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
  className?: string;
}

/**
 * Renders the ClassCove brand mark from public/logo without recoloring or redrawing.
 */
export function Logo({
  variant = "full",
  size = "md",
  preload = false,
  className,
}: LogoProps) {
  if (variant === "icon") {
    return (
      <span className={cn("inline-flex shrink-0 items-center", className)}>
        <Image
          src="/logo/classcove-app-icon.svg"
          alt="ClassCove"
          width={56}
          height={56}
          preload={preload}
          className={cn(ICON_SIZE_CLASSES[size], "rounded-sm object-contain")}
        />
      </span>
    );
  }

  return (
    <span className={cn("inline-flex shrink-0 items-center", className)}>
      <Image
        src="/logo/classcove-logo-light.png"
        alt="ClassCove"
        width={320}
        height={90}
        preload={preload}
        className={cn(FULL_SIZE_CLASSES[size], "object-contain dark:hidden")}
      />
      <Image
        src="/logo/classcove-logo-dark.png"
        alt="ClassCove"
        width={320}
        height={90}
        preload={preload}
        className={cn(
          FULL_SIZE_CLASSES[size],
          "hidden object-contain dark:block"
        )}
      />
    </span>
  );
}
