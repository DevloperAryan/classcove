import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-full border border-transparent bg-clip-padding font-semibold whitespace-nowrap transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-[var(--duration-state-change)] ease-state-change outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:not-aria-[haspopup]:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-status-unpaid aria-invalid:ring-2 aria-invalid:ring-status-unpaid/30 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-on-primary hover:bg-primary/85",
        secondary:
          "bg-surface-subtle text-on-surface-subtle hover:bg-outline/75 aria-expanded:bg-outline/75",
        surface:
          "border-outline/70 bg-icon-surface text-on-icon-surface shadow-card hover:bg-surface-subtle aria-expanded:bg-surface-subtle",
        outline:
          "border-outline bg-transparent text-on-background hover:bg-surface-subtle aria-expanded:bg-surface-subtle",
        ghost:
          "text-on-surface hover:bg-surface-subtle aria-expanded:bg-surface-subtle",
        destructive:
          "bg-status-unpaid-bg text-status-unpaid hover:bg-status-unpaid/15 focus-visible:ring-status-unpaid/40",
        link: "rounded-sm text-link underline-offset-4 hover:underline",
      },
      size: {
        default:
          "min-h-11 gap-2 px-5 py-2.5 text-label-lg has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        xs: "min-h-7 gap-1 px-2.5 py-1 text-label-sm has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3",
        sm: "min-h-9 gap-1.5 px-3.5 py-1.5 text-label-sm has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "min-h-12 gap-2 px-6 py-3 text-label-lg has-data-[icon=inline-end]:pr-5 has-data-[icon=inline-start]:pl-5 [&_svg:not([class*='size-'])]:size-5",
        icon: "size-11 [&_svg:not([class*='size-'])]:size-5",
        "icon-xs": "size-7 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-9 [&_svg:not([class*='size-'])]:size-4",
        "icon-lg": "size-12 [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
