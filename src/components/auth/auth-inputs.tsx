"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface AuthIconInputProps
  extends React.ComponentProps<typeof Input> {
  icon: React.ReactNode;
}

/**
 * Single-line input with a leading icon aligned inside a >=44px ClassCove field.
 */
export function AuthIconInput({
  icon,
  className,
  ...props
}: AuthIconInputProps) {
  return (
    <div className="relative flex items-center">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-4 flex items-center justify-center text-on-surface-muted [&_svg]:size-[18px]"
      >
        {icon}
      </span>
      <Input className={cn("min-h-12 pl-11", className)} {...props} />
    </div>
  );
}

export interface PasswordInputProps
  extends Omit<React.ComponentProps<typeof Input>, "type"> {
  icon?: React.ReactNode;
}

/**
 * Password field with optional leading icon and an accessible 44px show/hide visibility toggle.
 */
export function PasswordInput({
  icon,
  className,
  disabled,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = React.useState(false);

  return (
    <div className="relative flex items-center">
      {icon && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-4 flex items-center justify-center text-on-surface-muted [&_svg]:size-[18px]"
        >
          {icon}
        </span>
      )}
      <Input
        type={visible ? "text" : "password"}
        disabled={disabled}
        className={cn("min-h-12 pr-12", icon && "pl-11", className)}
        {...props}
      />
      <button
        type="button"
        disabled={disabled}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        onClick={() => setVisible((prev) => !prev)}
        className="absolute right-1 inline-flex size-11 items-center justify-center rounded-full text-on-surface-muted transition-colors duration-[var(--duration-state-change)] ease-state-change hover:bg-surface-subtle hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:pointer-events-none disabled:opacity-50"
      >
        {visible ? (
          <EyeOff className="size-[18px]" aria-hidden="true" />
        ) : (
          <Eye className="size-[18px]" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
