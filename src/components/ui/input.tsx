import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "min-h-11 w-full min-w-0 rounded-md border border-outline bg-surface px-4 py-2.5 text-base text-on-surface shadow-card transition-[color,background-color,border-color,box-shadow] duration-[var(--duration-state-change)] ease-state-change outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-label-sm file:text-on-surface placeholder:text-on-surface-muted focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:opacity-60 aria-invalid:border-status-unpaid aria-invalid:ring-2 aria-invalid:ring-status-unpaid/25 md:text-body-md dark:bg-surface-subtle/70 dark:focus-visible:bg-surface-subtle",
        className
      )}
      {...props}
    />
  )
}

export { Input }
