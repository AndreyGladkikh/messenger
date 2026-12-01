import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-colors duration-150 outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:border-border disabled:bg-secondary disabled:text-muted-foreground aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active",
        outline:
          "border-input bg-card text-foreground hover:bg-surface-hover aria-expanded:bg-surface-hover",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-surface-hover active:bg-surface-active aria-expanded:bg-surface-hover",
        ghost:
          "bg-transparent text-foreground hover:bg-surface-hover active:bg-surface-active aria-expanded:bg-surface-hover",
        destructive:
          "bg-destructive-subtle text-destructive hover:bg-destructive-subtle",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "gap-2 px-4",
        xs: "min-h-11 gap-2 px-3 text-xs",
        sm: "min-h-11 gap-2 px-3",
        lg: "min-h-11 gap-2 px-5",
        icon: "size-11 min-h-11 min-w-11 p-0",
        "icon-xs": "size-11 min-h-11 min-w-11 p-0",
        "icon-sm": "size-11 min-h-11 min-w-11 p-0",
        "icon-lg": "size-11 min-h-11 min-w-11 p-0",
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

export { Button }
