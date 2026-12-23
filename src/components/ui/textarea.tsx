import * as React from "react"
import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-24 w-full rounded-md border border-outline bg-surface px-4 py-3 text-base text-on-surface shadow-card transition-[color,background-color,border-color,box-shadow] duration-[var(--duration-state-change)] ease-state-change outline-none placeholder:text-on-surface-muted focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:opacity-60 aria-invalid:border-status-unpaid aria-invalid:ring-2 aria-invalid:ring-status-unpaid/25 md:text-body-md dark:bg-surface-subtle/70 dark:focus-visible:bg-surface-subtle",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
