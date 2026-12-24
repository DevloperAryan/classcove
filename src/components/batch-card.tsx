import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, type PastelTone } from "@/components/card";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface BatchAvatar {
  name: string;
  initials: string;
  src?: string;
}

export interface BatchCardProps {
  code: string;
  name: string;
  schedule: string;
  studentCount?: number;
  studentCountLabel?: string;
  tone?: PastelTone;
  avatars?: readonly BatchAvatar[];
  illustration?: {
    src: string;
    alt: string;
  };
  footerNote?: string;
  href?: string;
  actionLabel?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Pastel batch hero card showing batch code, name, student count, schedule, avatar stack, optional illustration, and open action.
 */
export function BatchCard({
  code,
  name,
  schedule,
  studentCount,
  studentCountLabel,
  tone = "lavender",
  avatars,
  illustration,
  footerNote,
  href,
  actionLabel,
  disabled = false,
  className,
}: BatchCardProps) {
  const visibleAvatars = avatars?.slice(0, 3) ?? [];
  const remainingCount =
    studentCount !== undefined && studentCount > visibleAvatars.length
      ? studentCount - visibleAvatars.length
      : 0;
  const countText =
    studentCountLabel ??
    (studentCount !== undefined
      ? `${studentCount} ${studentCount === 1 ? "Student" : "Students"}`
      : undefined);
  const showFooter = Boolean(
    visibleAvatars.length > 0 || footerNote || href
  );
  const avatarGroupNode =
    visibleAvatars.length > 0 ? (
      <AvatarGroup>
        {visibleAvatars.map((avatar) => (
          <Avatar key={`${avatar.name}-${avatar.initials}`}>
            {avatar.src && <AvatarImage src={avatar.src} alt="" />}
            <AvatarFallback>{avatar.initials}</AvatarFallback>
          </Avatar>
        ))}
        {remainingCount > 0 && (
          <AvatarGroupCount>+{remainingCount}</AvatarGroupCount>
        )}
      </AvatarGroup>
    ) : null;

  return (
    <Card
      variant="pastel"
      tone={tone}
      interactive={Boolean(href)}
      disabled={disabled}
      className={cn("h-full justify-between gap-4 rounded-2xl p-5", className)}
    >
      <div className="flex flex-col gap-1.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-label-sm opacity-85">{code}</p>
            <h3 className="mt-0.5 text-title-lg text-balance">{name}</h3>
          </div>

          {countText && (
            <span className="shrink-0 rounded-full bg-surface/85 px-3 py-1 text-label-sm font-semibold text-on-surface tabular-nums dark:bg-surface/80">
              {countText}
            </span>
          )}
        </div>

        <p className="text-body-md opacity-85">{schedule}</p>
      </div>

      {illustration && (
        <div className="relative h-28 w-full overflow-hidden rounded-xl bg-surface/60">
          <Image
            src={illustration.src}
            alt={illustration.alt}
            fill
            sizes="(max-width: 767px) 264px, (max-width: 1023px) 45vw, 320px"
            className="object-cover"
          />
        </div>
      )}

      {showFooter && (
        <div className="flex flex-col gap-3 pt-1">
          {footerNote && avatarGroupNode}

          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              {footerNote ? (
                <p className="truncate text-label-sm font-medium opacity-85 tabular-nums">
                  {footerNote}
                </p>
              ) : (
                avatarGroupNode
              )}
            </div>

            {href &&
              (disabled ? (
                <Button
                  size="icon"
                  disabled
                  aria-label={actionLabel ?? `Open ${name}`}
                >
                  <ArrowRight aria-hidden="true" />
                </Button>
              ) : (
                <Link
                  href={href}
                  prefetch={true}
                  aria-label={actionLabel ?? `Open ${name}`}
                  className={buttonVariants({ size: "icon" })}
                >
                  <ArrowRight aria-hidden="true" />
                </Link>
              ))}
          </div>
        </div>
      )}
    </Card>
  );
}
