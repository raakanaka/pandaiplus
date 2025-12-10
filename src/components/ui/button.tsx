import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { SpinnerGapIcon } from "@phosphor-icons/react/dist/csr/SpinnerGap";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center duration-100 border border-transparent whitespace-nowrap text-sm disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 transition-all active:opacity-90 font-medium",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary/95",
        destructive:
          "bg-destructive/10 text-destructive  hover:bg-destructive/20",
        outline:
          "border border-border bg-card text-primary hover:text-muted-foreground",
        "outline-solid":
          "border border-primary bg-card text-primary hover:border-primary/50",
        secondary:
          "bg-primary/5 text-primary  hover:bg-foreground/10 hover:bg-primary/10",
        "secondary-outline":
          "bg-secondary border-foreground/10 text-secondary-foreground  hover:bg-secondary/80 hover:border-transparent",
        ghost: "hover:bg-muted hover:primary",
        link: "text-primary underline-offset-4 hover:underline",
        success: "bg-emerald-500/10 text-emerald-500",
        accent: "bg-accent text-accent-foreground hover:bg-accent/90",
      },
      size: {
        default: "h-9 px-2.5 gap-2 [&_svg:not([class*='size-'])]:size-4 rounded-lg",
        sm: "h-8 px-2  gap-1.5 text-sm [&_svg:not([class*='size-'])]:size-3.5 rounded-md",
        xs: "h-7 px-2 text-xs gap-1 text-xs [&_svg:not([class*='size-'])]:size-3 rounded-sm",
        xxs: "h-6 px-2 text-xs gap-1 text-xs [&_svg:not([class*='size-'])]:size-3 rounded-xs",
        lg: "h-10 px-3 gap-2.5 text-[15px] [&_svg:not([class*='size-'])]:size-4 rounded-lg",
        icon: "size-9 [&_svg:not([class*='size-'])]:size-4.5 rounded-lg",
        "icon-sm": "size-8 text-sm [&_svg:not([class*='size-'])]:size-3.5 rounded-md",
        "icon-xs": "size-7 text-xs [&_svg:not([class*='size-'])]:size-3 rounded-sm",
        "icon-xxs": "size-6 text-xs [&_svg:not([class*='size-'])]:size-2.5 rounded-xs",
      },
      rounded: {
        false: "",
        true: "rounded-full",
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      rounded: false,
    },
  }
);

interface ButtonProps extends React.ComponentProps<"button">, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  loadingText?: string;
}

function Button({
  className,
  variant,
  size,
  asChild = false,
  rounded,
  loading = false,
  loadingText,
  children,
  disabled,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";

  // When asChild is true, Slot expects exactly one child element
  // Don't render loading spinner as sibling - it breaks Slot
  if (asChild) {
    return (
      <Comp
        data-slot="button"
        className={cn(buttonVariants({ variant, size, className, rounded }))}
        disabled={disabled || loading}
        {...props}
      >
        {children}
      </Comp>
    );
  }

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className, rounded }))}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <SpinnerGapIcon className="size-4 animate-spin" />
      )}
      {loading && loadingText ? loadingText : children}
    </Comp>
  );
}

export { Button, buttonVariants };

