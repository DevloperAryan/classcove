"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Toaster } from "sonner";

const DESKTOP_MEDIA_QUERY = "(min-width: 768px)";

function subscribeToDesktopQuery(callback: () => void) {
  const media = window.matchMedia(DESKTOP_MEDIA_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getDesktopSnapshot() {
  return window.matchMedia(DESKTOP_MEDIA_QUERY).matches;
}

function getDesktopServerSnapshot() {
  return false;
}

const subscribeMounted = () => () => {};

/**
 * Global Sonner toaster synced with next-themes and ClassCove design tokens.
 * Positions at top-center on phones so it never covers the bottom navigation bar,
 * and at bottom-right on tablet/desktop viewports.
 */
export function AppToaster() {
  const { resolvedTheme } = useTheme();
  const isDesktop = React.useSyncExternalStore(
    subscribeToDesktopQuery,
    getDesktopSnapshot,
    getDesktopServerSnapshot
  );
  const mounted = React.useSyncExternalStore(
    subscribeMounted,
    () => true,
    () => false
  );

  const toasterTheme = mounted
    ? resolvedTheme === "dark"
      ? "dark"
      : "light"
    : "system";

  return (
    <Toaster
      theme={toasterTheme}
      position={isDesktop ? "bottom-right" : "top-center"}
      offset={{ bottom: 24, right: 24, top: 16, left: 16 }}
      mobileOffset={{ top: 16, left: 16, right: 16 }}
      visibleToasts={3}
      duration={4000}
      style={
        {
          "--normal-bg": "var(--surface)",
          "--normal-text": "var(--on-surface)",
          "--normal-border": "var(--outline)",
          "--success-bg": "var(--surface)",
          "--success-text": "var(--on-surface)",
          "--success-border": "var(--outline)",
          "--error-bg": "var(--surface)",
          "--error-text": "var(--on-surface)",
          "--error-border": "var(--outline)",
          "--warning-bg": "var(--surface)",
          "--warning-text": "var(--on-surface)",
          "--warning-border": "var(--outline)",
          "--info-bg": "var(--surface)",
          "--info-text": "var(--on-surface)",
          "--info-border": "var(--outline)",
          "--border-radius": "var(--radius-md)",
          fontFamily: "var(--font-sans)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            "!rounded-md !border !border-outline !bg-surface !text-on-surface !shadow-card !font-sans",
          title: "!text-label-lg !text-on-surface",
          description: "!text-body-md !text-on-surface-muted",
          success: "[&_[data-icon]]:!text-status-paid",
          error: "[&_[data-icon]]:!text-status-unpaid",
          warning: "[&_[data-icon]]:!text-status-partial",
          actionButton:
            "!rounded-full !bg-primary !text-on-primary !text-label-sm !font-semibold",
          cancelButton:
            "!rounded-full !bg-surface-subtle !text-on-surface-subtle !text-label-sm !font-semibold",
        },
      }}
    />
  );
}
