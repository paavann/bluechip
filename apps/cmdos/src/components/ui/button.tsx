import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { useClickWaves } from "@/hooks/use-click-waves";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "bc-btn-motion relative overflow-hidden inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium cursor-pointer transition-[color,background-color,border-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bc-btn-gold bg-primary text-primary-foreground font-semibold shadow-sm hover:bg-[#e6b652] active:bg-[#c99835]",
        royal:
          "bg-royal text-white font-semibold shadow-sm hover:bg-[#3a6bff] active:bg-[#234fd6]",
        destructive:
          "bg-[#dc2626] text-white font-semibold border border-[#f87171]/40 shadow-sm hover:bg-[#ef4444] active:bg-[#b91c1c]",
        outline:
          "border border-border-control bg-surface-elevated text-foreground shadow-sm hover:bg-secondary hover:border-foreground/30",
        secondary:
          "bc-btn-secondary border border-border-control bg-secondary text-secondary-foreground shadow-sm hover:bg-accent",
        ghost: "text-muted-foreground hover:bg-secondary/80 hover:text-foreground",
        link: "text-royal-text underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-10 px-4 py-2",
        sm: "min-h-8 rounded-lg px-3 py-1.5 text-xs",
        lg: "min-h-11 rounded-lg px-6 py-2.5",
        icon: "size-9 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, children, onClick, disabled, ...props }, ref) => {
    const { triggerWave, waveElements } = useClickWaves(Boolean(disabled) || asChild);

    if (asChild) {
      return (
        <Slot
          className={cn(buttonVariants({ variant, size, className }))}
          ref={ref}
          onClick={onClick}
          {...props}
        >
          {children}
        </Slot>
      );
    }

    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled}
        onClick={(e) => {
          triggerWave(e);
          onClick?.(e);
        }}
        {...props}
      >
        {children}
        {waveElements}
      </button>
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
