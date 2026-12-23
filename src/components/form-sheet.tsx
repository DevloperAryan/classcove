"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const DESKTOP_SIZE_CLASSES = {
  sm: "md:max-w-sm",
  md: "md:max-w-md",
  lg: "md:max-w-lg",
} as const;

export interface FormSheetProps {
  trigger?: React.ReactElement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Responsive form container: bottom sheet on phones (< 768px) and centered dialog on tablet/desktop (768px+).
 */
export function FormSheet({
  trigger,
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = "md",
  className,
}: FormSheetProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger render={trigger} />}

      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Popup
          data-slot="form-sheet-content"
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 flex max-h-[90dvh] w-full flex-col gap-4 rounded-t-2xl border-x border-t border-outline/70 bg-surface px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-body-md text-on-surface shadow-card duration-[var(--duration-surface-enter)] ease-surface-enter outline-none data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-bottom-6 data-closed:animate-out data-closed:fade-out-0 data-closed:slide-out-to-bottom-6",
            "md:inset-x-auto md:top-1/2 md:bottom-auto md:left-1/2 md:max-h-[85dvh] md:w-[calc(100%-2rem)] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-xl md:border md:p-6 md:data-open:slide-in-from-bottom-0 md:data-open:zoom-in-95 md:data-closed:slide-out-to-bottom-0 md:data-closed:zoom-out-95",
            DESKTOP_SIZE_CLASSES[size],
            className
          )}
        >
          {/* Mobile drag handle */}
          <div
            aria-hidden="true"
            className="mx-auto h-1 w-10 shrink-0 rounded-full bg-outline md:hidden"
          />

          <div className="flex shrink-0 items-start justify-between gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <DialogTitle className="text-title-lg text-on-surface">
                {title}
              </DialogTitle>
              {description && (
                <DialogDescription className="text-body-md text-on-surface-muted">
                  {description}
                </DialogDescription>
              )}
            </div>

            <DialogClose
              render={
                <Button
                  variant="secondary"
                  size="icon"
                  aria-label="Close"
                  className="shrink-0"
                />
              }
            >
              <X aria-hidden="true" />
            </DialogClose>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
            {children}
          </div>

          {footer && (
            <div className="shrink-0 border-t border-outline/60 pt-4">
              {footer}
            </div>
          )}
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  );
}
